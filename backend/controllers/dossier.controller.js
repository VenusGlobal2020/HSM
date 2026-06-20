import Dossier from "../models/Dossier.js";
import EditHistory from "../models/EditHistory.js";
import { uploadToCloudinary } from "../utils/uploadToCloudinary.js";
import HS from '../models/HS.js';
import mongoose from "mongoose";
import { raw } from "express";

import axios from "axios";
import FormData from "form-data";

import OtherFace from "../models/OtherFace.js";

export const getFaceEmbedding = async (buffer, filename) => {
    try {
        const form = new FormData();
        form.append("file", buffer, filename);

        const res = await axios.post(
            `${process.env.FACE_SERVICE_URL}/embedding/raw`,
            form,
            {
                headers: form.getHeaders(),
                timeout: 8000,
            }
        );

        return res.data?.embedding || null;
    } catch (err) {
        console.error("Face service error:", err.message);
        return null;
    }
};



export const saveOtherFace = async ({
    hs_id,
    type,
    image_url,
    embedding
}) => {
    if (!embedding) return;

    await OtherFace.create({
        hs_id,
        type,
        image_url,
        embedding
    });
};

// --- Helper: indexed profile photos for relatives / co-accused / guarantors ---
// Images are sent by the frontend with field names like `relativeImg_0`,
// `relativeImg_2` (one per array entry that actually has a photo - entries
// without a photo simply have no field). Matching by the index embedded in
// the field name (instead of relying on upload order) guarantees a photo
// is always attached to the correct person, even when some entries in the
// array have no photo at all.
const processIndexedProfileImages = async (
    files,
    arrayData,
    fieldPrefix,
    folder,
    typePrefix,
    hs_id
) => {
    if (!files || !Array.isArray(arrayData) || !arrayData.length) return;

    const pattern = new RegExp(`^${fieldPrefix}_(\\d+)$`);

    await Promise.all(
        Object.entries(files).map(async ([fieldName, file]) => {
            const match = fieldName.match(pattern);
            if (!match) return;

            const index = Number(match[1]);
            if (!arrayData[index]) return;

            const imgUrl = await uploadToCloudinary(file, folder);
            arrayData[index].img_url = imgUrl;

            const embedding = await getFaceEmbedding(file.data, file.name);
            if (embedding) {
                await saveOtherFace({
                    hs_id,
                    type: typePrefix,
                    image_url: imgUrl,
                    embedding,
                });
            }
        })
    );
};

const processIndexedDocuments = async (
    files,
    arrayData,
    fieldPrefix,
    folder
) => {
    if (!files || !arrayData?.length) return;

    for (let i = 0; i < arrayData.length; i++) {
        const key = `${fieldPrefix}_${i}_documents`;
        const docFiles = files[key];

        if (!docFiles) continue;

        const fileArray = Array.isArray(docFiles)
            ? docFiles
            : [docFiles];

        arrayData[i].documents_url = [];

        for (const file of fileArray) {
            const url = await uploadToCloudinary(file, folder);
            arrayData[i].documents_url.push(url);
        }
    }
};


// --- Helper: indexed documents for array sections (EDIT) ---
const processIndexedDocumentsEdit = async (
    files,
    dossierArray,
    sectionKey,
    folder
) => {
    if (!files || !Array.isArray(dossierArray)) return;

    for (const [fieldName, fileOrFiles] of Object.entries(files)) {

        // ✅ Match key name: vehicle_docs_0
        const match = fieldName.match(
            new RegExp(`^${sectionKey}_docs_(\\d+)$`)
        );

        if (!match) continue;

        const index = Number(match[1]);
        if (!dossierArray[index]) continue;

        const fileList = Array.isArray(fileOrFiles)
            ? fileOrFiles
            : [fileOrFiles];

        if (!Array.isArray(dossierArray[index].documents_url)) {
            dossierArray[index].documents_url = [];
        }

        for (const file of fileList) {
            const url = await uploadToCloudinary(file, folder);
            dossierArray[index].documents_url.push(url);
        }
    }
};



// --- Helper: single object documents (EDIT) ---
const processSingleDocumentsEdit = async (files, dossierObject, folder) => {
    if (!files || !dossierObject) return;

    const fileArray = Array.isArray(files) ? files : [files];

    if (!Array.isArray(dossierObject.documents_url)) {
        dossierObject.documents_url = [];
    }

    await Promise.all(
        fileArray.map(async (file) => {
            const url = await uploadToCloudinary(file, folder);
            dossierObject.documents_url.push(url);
        })
    );
};


const getDeepChanges = (oldData, newData, path = '') => {
    const changes = [];

    // ================================
    // 📄 SPECIAL CASE: documents_url
    // ================================
    // 🚫 documents_url: NEVER log URLs
    if (path.includes('documents_url')) {
        if (
            Array.isArray(oldData) &&
            Array.isArray(newData) &&
            newData.length > oldData.length
        ) {
            changes.push({
                field: path.replace(/\[\d+\]$/, ''),
                action: 'ADD',
                old_value: undefined,
                new_value:' नया दस्तावेज़ जोड़ा गया',
            });
        }
        return changes; // ⛔ URL diff यहीं बंद
    }


    // --- Handle Array Changes (ADD, DELETE, EDIT) ---
    if (Array.isArray(oldData) && Array.isArray(newData)) {
        const minLength = Math.min(oldData.length, newData.length);

        // 1. Check for Edits in existing elements (up to minLength)
        for (let i = 0; i < minLength; i++) {
            const elementChanges = getDeepChanges(oldData[i], newData[i], `${path}[${i}]`);
            changes.push(...elementChanges);
        }

        // 2. Check for ADDITIONS
        if (newData.length > oldData.length) {
            for (let i = oldData.length; i < newData.length; i++) {
                changes.push({
                    field: `${path}[${i}]`,
                    old_value: undefined,
                    new_value: newData[i],
                    action: 'ADD',
                });
            }
        }

        // 3. Check for DELETIONS (Note: This assumes we are sending the full array,
        // if an element is missing in newData it's a deletion or an edit, we'll treat
        // length change as ADD/DELETE for simplicity here)
        // If an element is missing in the new array compared to the old one, it was deleted.
        if (oldData.length > newData.length) {
            for (let i = newData.length; i < oldData.length; i++) {
                // Warning: This only catches trailing deletions. Real deletion detection
                // requires key/ID matching, which is more complex. For this example, 
                // we'll stick to a simpler length comparison for 'deleted' at the end.
                changes.push({
                    field: `${path}[${i}]`,
                    old_value: oldData[i],
                    new_value: undefined,
                    action: 'DELETE',
                });
            }
        }
    }
    // --- Handle Object Changes (Nested Subdocuments/Fields) ---
    else if (typeof oldData === 'object' && oldData !== null && typeof newData === 'object' && newData !== null) {

        // Check for fields in the new data
        for (const key of Object.keys(newData)) {
            const newPath = path ? `${path}.${key}` : key;
            const oldValue = oldData[key];
            const newValue = newData[key];

            // 1. If it's an object/array, recurse
            if (typeof oldValue === 'object' && oldValue !== null && typeof newValue === 'object' && newValue !== null) {
                // If the key exists in oldData and newData, recurse
                const elementChanges = getDeepChanges(oldValue, newValue, newPath);
                changes.push(...elementChanges);
            }
            // 2. If it's a primitive value and it has changed
            else if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
                changes.push({
                    field: newPath,
                    old_value: oldValue,
                    new_value: newValue,
                    action: 'EDIT',
                });
            }
            // 3. If a new field is added (exists in newData but not in oldData)
            else if (oldValue === undefined && newValue !== undefined) {
                changes.push({
                    field: newPath,
                    old_value: undefined,
                    new_value: newValue,
                    action: 'ADD',
                });
            }
        }
    }
    // --- Handle Primitive Value Change (Top Level) ---
    else if (JSON.stringify(oldData) !== JSON.stringify(newData)) {
        changes.push({
            field: path,
            old_value: oldData,
            new_value: newData,
            action: 'EDIT',
        });
    }

    return changes;
};

export const createDossier = async (req, res) => {

    try {
        const user = req.user; // प्रमाणीकरण मिडलवेयर से

        if (!user) {
            return res.status(401).json({ message: "अनधिकृत पहुँच (Unauthorized)" });
        }

        // 1. FormData से JSON डेटा पार्स करें
        // क्योंकि FormData के स्ट्रिंग मान req.body में होते हैं, हमें उन्हें JSON.parse करना होगा
        const rawData = req.body;

        const hs_id = rawData.hs_id;

        if (!hs_id) {
            return res.status(400).json({ message: "HS ID अनिवार्य है" });
        }

        // 2. जटिल डेटा को JSON.parse करें
        const parsedData = {};
        for (const key in rawData) {
            try {
                // कोशिश करें कि इसे JSON ऑब्जेक्ट के रूप में पार्स करें
                parsedData[key] = JSON.parse(rawData[key]);
            } catch (e) {
                // यदि पार्स विफल हो जाता है, तो इसे सामान्य स्ट्रिंग के रूप में रखें
                parsedData[key] = rawData[key];
            }
        }

        // 3. HS की जाँच करें
        const hsRecord = await HS.findById(hs_id);
        if (!hsRecord) {
            return res.status(404).json({ message: "संबंधित HS रिकॉर्ड नहीं मिला" });
        }

        // 4. डुप्लीकेट डोजियर की जाँच करें
        const existingDossier = await Dossier.findOne({ hs_id: hs_id });
        if (existingDossier) {
            return res.status(409).json({ message: "इस HS के लिए डोजियर पहले ही मौजूद है। कृपया संपादित करें।" });
        }

        // 5. अधिकारी की तस्वीर अपलोड करें (Multer/File middleware req.file बनाता है)
        let officerImgUrl = null;
        if (req.files?.img) {
            const file = req.files.img;
            officerImgUrl = await uploadToCloudinary(file, "dossier-created-by-img");

            const embedding = await getFaceEmbedding(
                file.data,
                file.name
            );

            await saveOtherFace({
                hs_id,
                type: "OFFICER",
                image_url: officerImgUrl,
                embedding,
            });
        }

        // -------------------------
        // 4. Process face arrays (relatives / co-accused / guarantors)
        // -------------------------
        // NOTE: the frontend sends one field per array index that has a
        // photo (e.g. `relativeImg_0`, `relativeImg_2`), so a missing photo
        // on one entry can never shift another entry's photo onto the
        // wrong person.
        await processIndexedProfileImages(
            req.files,
            parsedData.relatives,
            "relativeImg",
            "dossier/relatives",
            "RELATIVE",
            hs_id
        );

        await processIndexedProfileImages(
            req.files,
            parsedData.coAccusedDetails,
            "coAccusedImg",
            "dossier/co-accused",
            "CO_ACCUSED",
            hs_id
        );

        await processIndexedProfileImages(
            req.files,
            parsedData.guarantors,
            "guarantorImg",
            "dossier/guarantors",
            "GUARANTOR",
            hs_id
        );

        // --- Helper for multiple document uploads per section ---
        const processDocuments = async (files, arrayData, folder) => {
            if (!files || !arrayData) return;

            const fileArray = Array.isArray(files) ? files : [files];

            await Promise.all(
                fileArray.map(async (file, fallbackIndex) => {
                    // Extract index from fieldname like relatives_0_documents
                    const match = file.fieldname?.match(/\d+/);
                    const idx = match ? Number(match[0]) : fallbackIndex;

                    if (!arrayData[idx]) return;

                    if (!arrayData[idx].documents_url) {
                        arrayData[idx].documents_url = [];
                    }

                    // ✅ Upload to Cloudinary
                    const url = await uploadToCloudinary(file, folder);

                    // ✅ Always push STRING URL
                    arrayData[idx].documents_url.push(url);
                })
            );
        };



        // Process documents for each array section
        await processIndexedDocuments(
            req.files,
            parsedData.relatives,
            "relatives",
            "dossier/relatives/docs"
        );

        await processIndexedDocuments(
            req.files,
            parsedData.coAccusedDetails,
            "coAccused",
            "dossier/co-accused/docs"
        );

        await processIndexedDocuments(
            req.files,
            parsedData.guarantors,
            "guarantor",
            "dossier/guarantors/docs"
        );

        await processIndexedDocuments(
            req.files,
            parsedData.advocates,
            "advocate",
            "dossier/advocates/docs"
        );

        await processIndexedDocuments(
            req.files,
            parsedData.vehicleDetails,
            "vehicle",
            "dossier/vehicles/docs"
        );

        await processIndexedDocuments(
            req.files,
            parsedData.jailPunishments,
            "jailPunishment",
            "dossier/jail-punishments/docs"
        );

        await processIndexedDocuments(
            req.files,
            parsedData.last10YearsActivities,
            "last10Years",
            "dossier/last10-years/docs"
        );

        await processIndexedDocuments(
            req.files,
            parsedData.criminalHistory,
            "criminalHistory",
            "dossier/criminal-history/docs"
        );


        // otherDocuments (single object)
        await processDocuments(
            req.files?.otherDocuments,
            [parsedData.otherDocuments],
            "dossier/other-documents"
        );

        // economicStatus (single object)
        await processDocuments(
            req.files?.economicStatusDocuments,
            [parsedData.economicStatus],
            "dossier/economic-status"
        );



        // 6. अंतिम डोजियर ऑब्जेक्ट बनाएं
        const finalDossierData = {
            ...parsedData, // सभी पार्स किया गया डेटा
            hs_id: hs_id,
            created_by: user._id,
            // चित्र URL को createdByOfficer ऑब्जेक्ट में डालें
            createdByOfficer: {
                ...parsedData.createdByOfficer,
                img_url: officerImgUrl,
            },
        };

        // 7. डेटाबेस में नया डोजियर बनाएं
        const newDossier = new Dossier(finalDossierData);
        await newDossier.save();

        return res.status(201).json({
            message: "डोजियर सफलतापूर्वक बनाया गया",
            data: newDossier,
        });

    } catch (error) {
        console.error("Dossier Creation Error:", error);
        res.status(500).json({
            message: "आंतरिक सर्वर त्रुटि",
            error: error.message,
        });
    }
};

export const updateDossier = async (req, res) => {
    try {
        const user = req.user;

        const rawBody = req.body;
        const updates = rawBody.updates ? JSON.parse(rawBody.updates) : rawBody;
        

        const dossierId = req.params.id;

        if (!user) {
            return res.status(401).json({ message: "Unauthorized access." });
        }

        const dossier = await Dossier.findById(dossierId);
        if (!dossier) {
            return res.status(404).json({ message: "Dossier not found" });
        }


        const oldDossierData = dossier.toObject({ getters: true });
        dossier.set(updates);

        // ================================
        // 📂 ARRAY DOCUMENT UPLOADS (EDIT)
        // ================================
        await processIndexedDocumentsEdit(
            req.files,
            dossier.relatives,
            "relatives",
            "dossier/relatives/docs"
        );

        // ================================
        // 🖼️ PROFILE PHOTO UPDATES (EDIT)
        // ================================
        // Previously these uploads were accepted by the frontend but never
        // read on the backend, so a new relative/co-accused/guarantor photo
        // chosen during an edit silently never saved. Wiring it up here
        // using the same index-safe matching used on create.
        await processIndexedProfileImages(
            req.files,
            dossier.relatives,
            "relativeImg",
            "dossier/relatives",
            "RELATIVE",
            dossier.hs_id
        );

        await processIndexedProfileImages(
            req.files,
            dossier.coAccusedDetails,
            "coAccusedImg",
            "dossier/co-accused",
            "CO_ACCUSED",
            dossier.hs_id
        );

        await processIndexedProfileImages(
            req.files,
            dossier.guarantors,
            "guarantorImg",
            "dossier/guarantors",
            "GUARANTOR",
            dossier.hs_id
        );

        await processIndexedDocumentsEdit(
            req.files,
            dossier.coAccusedDetails,
            "coAccused",
            "dossier/co-accused/docs"
        );

        await processIndexedDocumentsEdit(
            req.files,
            dossier.guarantors,
            "guarantor",
            "dossier/guarantors/docs"
        );

        await processIndexedDocumentsEdit(
            req.files,
            dossier.advocates,
            "advocate",
            "dossier/advocates/docs"
        );

        await processIndexedDocumentsEdit(
            req.files,
            dossier.vehicleDetails,
            "vehicle",
            "dossier/vehicles/docs"
        );

        await processIndexedDocumentsEdit(
            req.files,
            dossier.jailPunishments,
            "jailPunishment",
            "dossier/jail-punishments/docs"
        );

        await processIndexedDocumentsEdit(
            req.files,
            dossier.last10YearsActivities,
            "last10Years",
            "dossier/last10-years/docs"
        );

        await processIndexedDocumentsEdit(
            req.files,
            dossier.criminalHistory,
            "criminalHistory",
            "dossier/criminal-history/docs"
        );
        // ================================
        // 📂 SINGLE OBJECT DOCUMENTS (EDIT)
        // ================================
        await processSingleDocumentsEdit(
            req.files?.otherDocuments,
            dossier.otherDocuments,
            "dossier/other-documents"
        );

        await processSingleDocumentsEdit(
            req.files?.economicStatusDocuments,
            dossier.economicStatus,
            "dossier/economic-status"
        );


        const newDossierData = dossier.toObject({ getters: true });

        // 4. Calculate deep, specific changes
        const deepChanges = getDeepChanges(oldDossierData, newDossierData, '');

        if (deepChanges.length === 0) {
            return res.json({ message: "No actual changes detected. Dossier not updated." });
        }

        // 5. Handle officer image upload
        let img_url = null;
        if (req.files?.img) {
            // Assuming uploadToCloudinary is defined elsewhere
            img_url = await uploadToCloudinary(req.files.img, "dossier-edited-by-img");
        }



        // 6. SAVE the updated Dossier
        await dossier.save();

        // 7. Save edit log (Audit Trail) - NOW A SINGLE LOG ENTRY
        const historyLog = await EditHistory.create({
            dossier_id: dossier._id,
            edited_by: user._id,
            editor_details: {
                name: rawBody.editorName,
                pno: rawBody.editorPno,
                phone: rawBody.editorPhone,
                live_image_url: img_url || null
            },
            // 🔑 Store the ENTIRE array of changes here
            changes: deepChanges,
        });

        // Success response
        res.json({
            message: "Dossier updated successfully and audit trail logged.",
            updated_fields_count: deepChanges.length,
            // You can optionally return the ID of the single log entry
            edit_history_id: historyLog._id,
        });

    } catch (error) {
        console.error("Update Dossier Error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

export const getDossierEditHistory = async (req, res) => {
    try {
        const id = req.params.id;

        // Pagination
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        // Base filter (no search)
        const filter = { dossier_id: id };

        // Fetch paginated history
        const history = await EditHistory.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        // Total count
        const total = await EditHistory.countDocuments(filter);

        return res.json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            data: history
        });

    } catch (error) {
        console.error("History Fetch Error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};


