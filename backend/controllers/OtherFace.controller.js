import OtherFace from "../models/OtherFace.js";
import HS from "../models/HS.js";
import axios from "axios";
import FormData from "form-data";

/* cosine similarity */
function cosineSimilarity(a, b) {
    let dot = 0, normA = 0, normB = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }
    return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export const searchOtherFacesByImage = async (req, res) => {
    try {
        if (!req.files?.face) {
            return res.status(400).json({ message: "Face image required" });
        }

        // =============================
        // 1. GET EMBEDDING FROM PYTHON
        // =============================
        const form = new FormData();
        form.append("file", req.files.face.data, req.files.face.name);

        let pyRes;
        try {
            pyRes = await axios.post(
                `${process.env.FACE_SERVICE_URL}/embedding/raw`,
                form,
                { headers: form.getHeaders(), timeout: 8000 }
            );
        } catch (err) {
            return res.status(500).json({
                message: "Face service unavailable"
            });
        }

        const queryEmbedding = pyRes.data.embedding;
        if (!queryEmbedding) {
            return res.json({ match: false, results: [] });
        }

        // =============================
        // 2. LOAD ALL OTHER FACES
        // =============================
        const faces = await OtherFace
            .find()
            .select("+embedding hs_id type image_url")
            .lean();

        const THRESHOLD = 0.6;
        const matches = [];

        for (const face of faces) {
            const score = cosineSimilarity(queryEmbedding, face.embedding);
            if (score >= THRESHOLD) {
                matches.push({
                    hs_id: face.hs_id,
                    type: face.type,
                    image_url: face.image_url,
                    score
                });
            }
        }

        if (matches.length === 0) {
            return res.json({ match: false, results: [] });
        }

        // =============================
        // 3. POPULATE HS DETAILS
        // =============================
        const hsIds = [...new Set(matches.map(m => m.hs_id.toString()))];

        const hsRecords = await HS.find({ _id: { $in: hsIds } })
            .select("hs_no name")
            .lean();

        const hsMap = {};
        hsRecords.forEach(hs => {
            hsMap[hs._id.toString()] = hs;
        });

        const finalResults = matches.map(m => ({
            hs_id: m.hs_id,
            hs_no: hsMap[m.hs_id.toString()]?.hs_no || null,
            hs_name: hsMap[m.hs_id.toString()]?.name || null,
            type: m.type,
            image_url: m.image_url,
            score: Number(m.score.toFixed(4))
        }));

        // =============================
        // 4. SORT BY SCORE DESC
        // =============================
        finalResults.sort((a, b) => b.score - a.score);

        return res.json({
            match: true,
            count: finalResults.length,
            results: finalResults
        });

    } catch (error) {
        console.error("OtherFace search error:", error);
        return res.status(500).json({
            message: "Internal server error",
            error: error.message
        });
    }
};
