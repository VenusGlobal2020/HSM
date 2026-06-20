// controllers/hsController.js
import mongoose from "mongoose";
import Dossier from "../models/Dossier.js";
import HS from "../models/HS.js";
import ExcelJS from 'exceljs';
import { uploadToCloudinary } from "../utils/uploadToCloudinary.js";

import axios from "axios";
import FormData from "form-data";
import HSFace from "../models/HSFace.js";
import { notifyHsStatusChange } from "../utils/whatsapp.js";







export const createHS = async (req, res) => {

    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        /* ==========================
           DOCUMENT VALIDATION
        ========================== */
        if (!req.files?.document) {
            return res.status(400).json({ message: "Document upload is required" });
        }

        const documentFile = req.files.document;
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/jpg",
            "application/pdf",
        ];

        if (!allowedTypes.includes(documentFile.mimetype)) {
            return res.status(400).json({ message: "Only Image or PDF allowed" });
        }

        if (documentFile.size > 5 * 1024 * 1024) {
            return res.status(400).json({ message: "File must be less than 5MB" });
        }

        /* ==========================
           DUPLICATE HS CHECK
        ========================== */
        const existingHS = await HS.findOne({ hs_no: req.body.hs_no });
        if (existingHS) {
            return res.status(400).json({
                message: "HS नंबर पहले से मौजूद है, कृपया नया HS नंबर दें",
            });
        }

        /* ==========================
           UPLOAD DOCUMENT
        ========================== */
        const documentUrl = await uploadToCloudinary(
            documentFile,
            "hs_documents"
        );

        /* ==========================
           BODY PARSING
        ========================== */
        let bodyData = req.body;
        if (typeof bodyData.address === "string") {
            bodyData.address = JSON.parse(bodyData.address);
        }
        if (typeof bodyData.criminal === "string") {
            bodyData.criminal = JSON.parse(bodyData.criminal);
        }

        /* ==========================
           FACE PHOTO (1 REQUIRED)
        ========================== */
        if (!req.files?.face) {
            return res.status(400).json({ message: "अपराधी की फोटो आवश्यक है" });
        }

        const faceFile = req.files.face;
        const allowedImageTypes = ["image/jpeg", "image/png", "image/jpg"];

        if (!allowedImageTypes.includes(faceFile.mimetype)) {
            return res.status(400).json({ message: "Invalid face image format" });
        }

        /* ==========================
           GENERATE EMBEDDING
        ========================== */
        let faceEmbedding;

        try {
            const formData = new FormData();
            formData.append("file", faceFile.data, {
                filename: faceFile.name,
                contentType: faceFile.mimetype,
            });

            const faceRes = await axios.post(
                `${process.env.FACE_SERVICE_URL}/embedding`,
                formData,
                {
                    headers: formData.getHeaders(),
                    timeout: 15000,
                }
            );

            faceEmbedding = faceRes.data.embedding;

        } catch (err) {
            console.error("Face embedding error:", err?.response?.data || err.message);
            return res.status(400).json({
                message: err?.response?.data?.detail ||
                    "Face verification failed. Please upload a clear, single-face photo.",
            });
        }

        /* ==========================
           CREATE HS (TRANSACTION)
        ========================== */
        const hsPayload = {
            ...bodyData,
            created_by: user._id,
            hs_document: documentUrl,
            hs_no: bodyData.hs_no,
        };

        if (user.role === "base_admin") {
            hsPayload.super_parent = user.super_parent;
        }

        const newHS = await HS.create(hsPayload);

        /* ==========================
           UPLOAD FACE PHOTO
        ========================== */
        const faceImageUrl = await uploadToCloudinary(faceFile, "hs_faces");

        /* ==========================
           SAVE EMBEDDING
        ========================== */
        await HSFace.create(
            {
                hs_id: newHS._id,
                embedding: faceEmbedding,
                image_url: faceImageUrl,
            }
        );

        return res.status(201).json({
            message: "HS record created successfully",
            data: newHS,
        });

    } catch (error) {

        console.error("HS Create Error:", error);
        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
};


export const getHS = async (req, res) => {
    try {
        const user = req.user;

        if (!user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // Pagination
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        // Search text
        const search = req.query.search?.trim() || "";

        // ==================================
        // ROLE FILTER
        // ==================================
        let roleFilter = {};

        if (user.role === "super_admin") {
            roleFilter = { super_parent: user._id };

        } else if (user.role === "base_admin") {
            roleFilter = {
                $or: [
                    { base_parent: user._id },
                    { created_by: user._id }
                ]
            };

        } else if (user.role === "admin") {
            roleFilter = { admin_id: user._id };

        } else if (user.role === "view_admin") {
            roleFilter = {
                $or: [
                    { super_parent: user.created_by },
                    { base_parent: user.created_by },
                    { created_by: user.created_by }
                ]
            };

        } else if (user.role === "master_admin") {
            roleFilter = {};
        }

        // ============================
        // FINAL AGGREGATION
        // ============================
        const hsData = await HS.aggregate([

            // Match role filter
            { $match: roleFilter },

            // Lookup created_by → UserInfo
            {
                $lookup: {
                    from: "userinfos",
                    localField: "created_by",
                    foreignField: "user_id",
                    as: "createdByInfo"
                }
            },
            { $unwind: { path: "$createdByInfo", preserveNullAndEmptyArrays: true } },

            // Lookup admin_id → UserInfo
            {
                $lookup: {
                    from: "userinfos",
                    localField: "admin_id",
                    foreignField: "user_id",
                    as: "adminInfo"
                }
            },
            { $unwind: { path: "$adminInfo", preserveNullAndEmptyArrays: true } },

            // =============================
            // SEARCH FILTER
            // =============================
            {
                $match: {
                    $or: [
                        { hs_no: { $regex: search, $options: "i" } },
                        { name: { $regex: search, $options: "i" } },

                        // Search inside joined UserInfo
                        { "createdByInfo.name": { $regex: search, $options: "i" } },
                        { "adminInfo.name": { $regex: search, $options: "i" } },

                        // address search
                        { "address.address": { $regex: search, $options: "i" } },
                        { "address.district": { $regex: search, $options: "i" } },
                        { "address.state": { $regex: search, $options: "i" } }
                    ]
                }
            },

            // Sort
            { $sort: { createdAt: -1 } },

            // Pagination
            { $skip: skip },
            { $limit: limit },

            // Final projection
            {
                $project: {
                    hs_no: 1,
                    name: 1,
                    address: 1,
                    created_at: "$createdAt",
                    status: 1,

                    created_by: {
                        _id: "$created_by",
                        name: "$createdByInfo.name"
                    },

                    admin_id: {
                        _id: "$admin_id",
                        name: "$adminInfo.name"
                    }
                }
            }
        ]);

        // Count total (with same filters except pagination)
        const totalCount = await HS.aggregate([
            { $match: roleFilter },

            {
                $lookup: {
                    from: "userinfos",
                    localField: "created_by",
                    foreignField: "user_id",
                    as: "createdByInfo"
                }
            },
            { $unwind: { path: "$createdByInfo", preserveNullAndEmptyArrays: true } },

            {
                $lookup: {
                    from: "userinfos",
                    localField: "admin_id",
                    foreignField: "user_id",
                    as: "adminInfo"
                }
            },
            { $unwind: { path: "$adminInfo", preserveNullAndEmptyArrays: true } },

            {
                $match: {
                    $or: [
                        { hs_no: { $regex: search, $options: "i" } },
                        { name: { $regex: search, $options: "i" } },
                        { "createdByInfo.name": { $regex: search, $options: "i" } },
                        { "adminInfo.name": { $regex: search, $options: "i" } },
                        { "address.address": { $regex: search, $options: "i" } }
                    ]
                }
            },

            { $count: "total" }
        ]);

        const total = totalCount[0]?.total || 0;

        return res.json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            data: hsData
        });

    } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};


export const getAllHS = async (req, res) => {
    try {
        const user = req.user;

        if (!user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // Pagination
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        // Search text
        const search = req.query.search?.trim() || "";


        // ============================
        // FINAL AGGREGATION
        // ============================
        const hsData = await HS.aggregate([

            // Lookup created_by → UserInfo
            {
                $lookup: {
                    from: "userinfos",
                    localField: "created_by",
                    foreignField: "user_id",
                    as: "createdByInfo"
                }
            },
            { $unwind: { path: "$createdByInfo", preserveNullAndEmptyArrays: true } },

            // Lookup admin_id → UserInfo
            {
                $lookup: {
                    from: "userinfos",
                    localField: "admin_id",
                    foreignField: "user_id",
                    as: "adminInfo"
                }
            },
            { $unwind: { path: "$adminInfo", preserveNullAndEmptyArrays: true } },

            // =============================
            // SEARCH FILTER
            // =============================
            {
                $match: {
                    $or: [
                        { hs_no: { $regex: search, $options: "i" } },
                        { name: { $regex: search, $options: "i" } },

                        // Search inside joined UserInfo
                        { "createdByInfo.name": { $regex: search, $options: "i" } },
                        { "adminInfo.name": { $regex: search, $options: "i" } },

                        // address search
                        { "address.address": { $regex: search, $options: "i" } },
                        { "address.district": { $regex: search, $options: "i" } },
                        { "address.state": { $regex: search, $options: "i" } }
                    ]
                }
            },

            // Sort
            { $sort: { createdAt: -1 } },

            // Pagination
            { $skip: skip },
            { $limit: limit },

            // Final projection
            {
                $project: {
                    hs_no: 1,
                    name: 1,
                    address: 1,
                    created_at: "$createdAt",
                    status: 1,

                    created_by: {
                        _id: "$created_by",
                        name: "$createdByInfo.name"
                    },

                    admin_id: {
                        _id: "$admin_id",
                        name: "$adminInfo.name"
                    }
                }
            }
        ]);

        // Count total (with same filters except pagination)
        const totalCount = await HS.aggregate([

            {
                $lookup: {
                    from: "userinfos",
                    localField: "created_by",
                    foreignField: "user_id",
                    as: "createdByInfo"
                }
            },
            { $unwind: { path: "$createdByInfo", preserveNullAndEmptyArrays: true } },

            {
                $lookup: {
                    from: "userinfos",
                    localField: "admin_id",
                    foreignField: "user_id",
                    as: "adminInfo"
                }
            },
            { $unwind: { path: "$adminInfo", preserveNullAndEmptyArrays: true } },

            {
                $match: {
                    $or: [
                        { hs_no: { $regex: search, $options: "i" } },
                        { name: { $regex: search, $options: "i" } },
                        { "createdByInfo.name": { $regex: search, $options: "i" } },
                        { "adminInfo.name": { $regex: search, $options: "i" } },
                        { "address.address": { $regex: search, $options: "i" } }
                    ]
                }
            },

            { $count: "total" }
        ]);

        const total = totalCount[0]?.total || 0;

        return res.json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            data: hsData
        });

    } catch (error) {
        console.log("HS Fetch Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};




export const getSingleHS = async (req, res) => {
    try {
        const user = req.user;
        const { id } = req.params;

        if (!user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        if (!id) {
            return res.status(400).json({ message: "HS ID is required" });
        }

        // ==============================
        // FETCH HS WITH USERINFO (ADMIN + CREATED_BY)
        // ==============================
        const hsData = await HS.aggregate([
            { $match: { _id: new mongoose.Types.ObjectId(id) } },

            // Created By UserInfo
            {
                $lookup: {
                    from: "userinfos",
                    localField: "created_by",
                    foreignField: "user_id",
                    as: "createdByInfo"
                }
            },
            { $unwind: { path: "$createdByInfo", preserveNullAndEmptyArrays: true } },

            // Admin UserInfo
            {
                $lookup: {
                    from: "userinfos",
                    localField: "admin_id",
                    foreignField: "user_id",
                    as: "adminInfo"
                }
            },
            { $unwind: { path: "$adminInfo", preserveNullAndEmptyArrays: true } },

            {
                $project: {
                    hs_no: 1,
                    name: 1,
                    address: 1,
                    criminal: 1,
                    hs_document: 1,
                    created_at: "$createdAt",
                    status: 1,
                    status_updated_at: 1,

                    created_by: {
                        _id: "$created_by",
                        name: "$createdByInfo.name"
                    },

                    admin_id: {
                        _id: "$admin_id",
                        name: "$adminInfo.name"
                    }
                }
            }
        ]);

        if (hsData.length === 0) {
            return res.status(404).json({
                message: "Record not found"
            });
        }

        const hsRecord = hsData[0];

        // ==============================
        // FETCH DOSSIER
        // ==============================
        const dossierRecord = await Dossier.findOne({ hs_id: id });

        const hs_img = await HSFace.findOne({ hs_id: id }).select("image_url")

        return res.json({
            message: "Record fetched successfully",
            hs: hsRecord,
            dossier: dossierRecord || null,
            hs_img: hs_img || null,
        });

    } catch (error) {
        console.log("HS Single Fetch Error:", error);
        res.status(500).json({
            message: "Internal Server Error",
            error: error.message
        });
    }
};


export const getHsLatLong = async (req, res) => {
    try {
        const user = req.user;

        if (!user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // ============================
        // ROLE FILTER
        // ============================
        let roleFilter = {};

        if (user.role === "super_admin") {
            roleFilter = { super_parent: user._id };

        } else if (user.role === "base_admin") {
            roleFilter = {
                $or: [
                    { base_parent: user._id },
                    { created_by: user._id }
                ]
            };

        } else if (user.role === "admin") {
            roleFilter = { admin_id: user._id };

        } else if (user.role === "view_admin") {
            roleFilter = {
                $or: [
                    { super_parent: user.created_by },
                    { base_parent: user.created_by },
                    { created_by: user.created_by }
                ]
            };

        } else if (user.role === "master_admin") {
            roleFilter = {};
        }

        // ============================
        // QUERY FILTER (FROM useEffect)
        // ============================
        const queryFilter = {};



        if (req.query.admin) {
            queryFilter.admin_id = new mongoose.Types.ObjectId(req.query.admin);
        } else if (req.query.created_by) {
            queryFilter.created_by = new mongoose.Types.ObjectId(req.query.created_by);
        } else if (req.query.super_parent) {
            queryFilter.super_parent = new mongoose.Types.ObjectId(req.query.super_parent);
        }

        // ============================
        // FINAL MATCH CONDITION
        // ============================
        const finalMatch =
            Object.keys(queryFilter).length > 0
                ? queryFilter
                : roleFilter;


        const hsData = await HS.aggregate([
            { $match: finalMatch },

            // Sort latest first
            { $sort: { createdAt: -1 } },

            // Only required fields
            {
                $project: {
                    _id: 0,
                    hs_no: 1,
                    name: 1,
                    district: "$address.district",
                    lat_long: "$address.lat_long"
                }
            }
        ]);

        return res.json({
            total: hsData.length,
            data: hsData
        });

    } catch (error) {
        console.log("HS Fetch Error:", error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};


export const exportHS = async (req, res) => {
    try {
        const user = req.user;

        if (!user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // Search text
        const search = req.query.search?.trim() || "";

        // ==================================
        // ROLE FILTER
        // ==================================
        let roleFilter = {};

        if (user.role === "super_admin") {
            roleFilter = { super_parent: user._id };

        } else if (user.role === "base_admin") {
            roleFilter = {
                $or: [
                    { base_parent: user._id },
                    { created_by: user._id }
                ]
            };

        } else if (user.role === "admin") {
            roleFilter = { admin_id: user._id };

        } else if (user.role === "view_admin") {
            roleFilter = {
                $or: [
                    { super_parent: user.created_by },
                    { base_parent: user.created_by },
                    { created_by: user.created_by }
                ]
            };

        } else if (user.role === "master_admin") {
            roleFilter = {};
        }

        // ============================
        // CREATE WORKBOOK & WORKSHEET
        // ============================
        const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({
            stream: res,
            useStyles: true,
            useSharedStrings: true
        });

        const worksheet = workbook.addWorksheet('HS डेटा', {
            pageSetup: {
                paperSize: 9,
                orientation: 'landscape',
                fitToPage: true
            }
        });

        // Set response headers for Excel download
        const fileName = `HS_Export_${new Date().toISOString().split('T')[0]}.xlsx`;
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
        res.setHeader('Cache-Control', 'no-cache');

        // ============================
        // DEFINE COLUMNS (HINDI HEADERS)
        // ============================
        worksheet.columns = [
            { header: 'क्रम संख्या', key: 'sno', width: 12 },
            { header: 'HS नंबर', key: 'hs_no', width: 15 },
            { header: 'नाम', key: 'name', width: 25 },
            { header: 'पता', key: 'address', width: 35 },
            { header: 'जिला', key: 'district', width: 18 },
            { header: 'राज्य', key: 'state', width: 18 },
            { header: 'थाना', key: 'thana', width: 20 },
            { header: 'चौकी', key: 'chowki', width: 20 },
            { header: 'निर्माण तिथि', key: 'created_at', width: 18 }
        ];

        // Style header row
        worksheet.getRow(1).font = {
            bold: true,
            size: 12,
            name: 'Mangal' // Hindi font
        };
        worksheet.getRow(1).alignment = {
            vertical: 'middle',
            horizontal: 'center'
        };
        worksheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFD3D3D3' }
        };
        worksheet.getRow(1).border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
        };

        // Commit header row
        worksheet.getRow(1).commit();

        // ============================
        // STREAM DATA FROM MONGODB
        // ============================
        const pipeline = [
            // Match role filter
            { $match: roleFilter },

            // Lookup created_by → UserInfo
            {
                $lookup: {
                    from: "userinfos",
                    localField: "created_by",
                    foreignField: "user_id",
                    as: "createdByInfo"
                }
            },
            { $unwind: { path: "$createdByInfo", preserveNullAndEmptyArrays: true } },

            // Lookup admin_id → UserInfo
            {
                $lookup: {
                    from: "userinfos",
                    localField: "admin_id",
                    foreignField: "user_id",
                    as: "adminInfo"
                }
            },
            { $unwind: { path: "$adminInfo", preserveNullAndEmptyArrays: true } },

            // Search filter
            {
                $match: {
                    $or: [
                        { hs_no: { $regex: search, $options: "i" } },
                        { name: { $regex: search, $options: "i" } },
                        { "createdByInfo.name": { $regex: search, $options: "i" } },
                        { "adminInfo.name": { $regex: search, $options: "i" } },
                        { "address.address": { $regex: search, $options: "i" } },
                        { "address.district": { $regex: search, $options: "i" } },
                        { "address.state": { $regex: search, $options: "i" } }
                    ]
                }
            },

            // Sort
            { $sort: { createdAt: -1 } },

            // Project only needed fields
            {
                $project: {
                    hs_no: 1,
                    name: 1,
                    address: 1,
                    createdAt: 1,
                    thana_name: "$createdByInfo.name",
                    chowki_name: "$adminInfo.name"
                }
            }
        ];

        // Create cursor for streaming
        const cursor = HS.aggregate(pipeline).cursor();

        let serialNumber = 1;
        let rowCount = 0;
        const BATCH_SIZE = 100; // Process in batches for better performance

        // Process records in streaming fashion
        for await (const record of cursor) {
            try {
                const row = worksheet.addRow({
                    sno: serialNumber++,
                    hs_no: record.hs_no || '',
                    name: record.name || '',
                    address: record.address?.address || '',
                    district: record.address?.district || '',
                    state: record.address?.state || '',
                    thana: record.thana_name || 'N/A',
                    chowki: record.chowki_name || 'N/A',
                    created_at: record.createdAt
                        ? new Date(record.createdAt).toLocaleDateString('hi-IN')
                        : ''
                });

                // Add borders to all cells in the row
                row.eachCell({ includeEmpty: true }, (cell) => {
                    cell.border = {
                        top: { style: 'thin' },
                        left: { style: 'thin' },
                        bottom: { style: 'thin' },
                        right: { style: 'thin' }
                    };
                    cell.alignment = {
                        vertical: 'middle',
                        wrapText: true
                    };
                });

                // Commit row to stream
                row.commit();
                rowCount++;

                // Periodically commit worksheet for memory efficiency
                if (rowCount % BATCH_SIZE === 0) {
                    await worksheet.commit();
                }

            } catch (rowError) {
                console.error('Error processing row:', rowError);
                // Continue processing other rows
                continue;
            }
        }

        // Final commit
        await worksheet.commit();
        await workbook.commit();

        console.log(`Excel export completed: ${rowCount} rows exported`);

    } catch (error) {
        console.error("HS Export Error:", error);

        // If headers not sent yet, send error response
        if (!res.headersSent) {
            res.status(500).json({
                message: "Export failed",
                error: error.message
            });
        } else {
            // If streaming already started, can't send JSON error
            // Log it and end the response
            console.error("Error during streaming, response already started");
            res.end();
        }
    }
};

/* =========================================================
   UPDATE HS CUSTODY STATUS (Bailed / In Prison)
   Only the thana (base_admin) that created the HS record may
   change this. On every change, every phone number configured
   in that thana's notify_numbers list gets a WhatsApp alert.
========================================================= */
export const updateHsStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;
        const user = req.user;

        if (!["bailed", "in_prison"].includes(status)) {
            return res.status(400).json({ message: "Status must be 'bailed' or 'in_prison'" });
        }

        const hs = await HS.findById(id);
        if (!hs) {
            return res.status(404).json({ message: "HS record not found" });
        }

        // Only the thana that created this HS record may change its status.
        if (String(hs.created_by) !== String(user._id)) {
            return res.status(403).json({ message: "Only the thana that created this record can change its status" });
        }

        hs.status = status;
        hs.status_updated_at = new Date();
        hs.status_updated_by = user._id;
        await hs.save();

        // Fire WhatsApp alerts to every number this thana has configured.
        // This must never block or fail the status update itself - even if
        // WhatsApp is unreachable or unconfigured, the status change has
        // already been saved above.
        let notifyResults = [];
        if (user.notify_numbers?.length) {
            try {
                notifyResults = await notifyHsStatusChange(user.notify_numbers, {
                    hs_no: hs.hs_no,
                    name: hs.name,
                    status: hs.status,
                    thanaName: user.username,
                    updatedAt: hs.status_updated_at,
                });
            } catch (notifyErr) {
                console.error("WhatsApp notification batch failed:", notifyErr.message);
            }
        }

        return res.status(200).json({
            message: "Status updated successfully",
            status: hs.status,
            notified: notifyResults,
        });
    } catch (error) {
        console.error("Update HS status error:", error);
        return res.status(500).json({ message: "Failed to update status", error: error.message });
    }
};