import axios from "axios";
import FormData from "form-data";
import HSFace from "../models/HSFace.js";
import HS from "../models/HS.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { uploadToCloudinary } from "../utils/uploadToCloudinary.js";




function cosineSimilarity(a, b) {
    let dot = 0, normA = 0, normB = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }
    return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}


export const searchByFace = async (req, res) => {
    try {
        if (!req.files?.face) {
            return res.status(400).json({ message: "Face image required" });
        }

        // Get embedding from Python
        const formData = new FormData();
        // formData.append("file", req.files.face.data, req.files.face.name);
        formData.append("file", req.files.face.data, {
            filename: req.files.face.name,
            contentType: req.files.face.mimetype,
        });


        let pyRes;
        try {
            pyRes = await axios.post(
                `${process.env.FACE_SERVICE_URL}/embedding`,
                formData,
                { headers: formData.getHeaders() }
            );
        } catch (err) {
            // 🔐 SAFE ERROR FORWARD
            if (err.response?.data?.detail) {
                return res.status(400).json({
                    match: false,
                    message: err.response.data.detail
                });
            }

            console.error("Face service error:", err.message);
            return res.status(500).json({
                match: false,
                message: "Face recognition service unavailable"
            });
        }

        const queryEmbedding = pyRes.data.embedding;

        // Load embeddings from DB
        const faces = await HSFace.find().select("+embedding");

        let bestMatch = null;
        let bestScore = 0;

        for (const face of faces) {
            const score = cosineSimilarity(queryEmbedding, face.embedding);
            if (score > bestScore) {
                bestScore = score;
                bestMatch = face;
            }
        }

        if (!bestMatch || bestScore < 0.6) {
            return res.json({ match: false });
        }

        // Fetch the corresponding HS document for the best match
        const hs = await HS.findById(bestMatch.hs_id)
            .select("name hs_no address criminal"); // Only select the fields you need

        if (!hs) {
            return res.json({ match: false, message: "HS document not found" });
        }

        return res.json({
            match: true,
            score: bestScore,
            hs: hs,
            hs_img: bestMatch.image_url
        });
    } catch (error) {
        console.error("Error in searchByFace:", error);
        return res.status(500).json({ message: "An error occurred while processing the request", error: error.message });
    }
};


export const changeHSFaceImage = async (req, res) => {
    try {
        const user = req.user;
        const { hs_id } = req.params;
        const { password } = req.body;

        // ==========================
        // AUTH CHECK
        // ==========================
        if (!password) {
            return res.status(400).json({ message: "Password is required" });
        }

        const dbUser = await User.findById(user._id).select("+password");
        const isMatch = await bcrypt.compare(password, dbUser.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid password" });
        }

        // ==========================
        // FILE VALIDATION
        // ==========================
        if (!req.files?.face) {
            return res.status(400).json({ message: "Face image is required" });
        }

        const faceFile = req.files.face;
        const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];

        if (!allowedTypes.includes(faceFile.mimetype)) {
            return res.status(400).json({ message: "Invalid image format" });
        }

        if (faceFile.size > 3 * 1024 * 1024) {
            return res.status(400).json({ message: "Image must be under 3MB" });
        }

        // ==========================
        // FIND EXISTING FACE
        // ==========================
        const hsFace = await HSFace.findOne({ hs_id });

        if (!hsFace) {
            return res.status(404).json({ message: "HS face record not found" });
        }

        // ==========================
        // UPLOAD IMAGE
        // ==========================
        const faceImageUrl = await uploadToCloudinary(faceFile, "hs_faces");

        // ==========================
        // SEND TO PYTHON SERVICE
        // ==========================
        const formData = new FormData();
        // formData.append("file", faceFile.data, faceFile.name);
        formData.append("file", faceFile.data, {
            filename: faceFile.name,
            contentType: faceFile.mimetype,
        });


        let embedding;

        try {
            const faceRes = await axios.post(
                `${process.env.FACE_SERVICE_URL}/embedding`,
                formData,
                { headers: formData.getHeaders(), timeout: 10000 }
            );

            embedding = faceRes.data.embedding;

            if (!embedding || embedding.length !== 512) {
                return res.status(400).json({ message: "Invalid face detected" });
            }
        } catch (err) {
            return res.status(400).json({
                message: "Face processing failed (no / multiple faces)"
            });
        }

        // ==========================
        // UPDATE HS FACE
        // ==========================
        hsFace.image_url = faceImageUrl;
        hsFace.embedding = embedding;
        await hsFace.save();

        res.json({
            message: "HS face image updated successfully",
            image_url: faceImageUrl
        });

    } catch (error) {
        console.error("Change Face Error:", error);
        res.status(500).json({
            message: "Internal Server Error",
            error: error.message
        });
    }
};



