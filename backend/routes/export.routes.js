import express from 'express';
import { downloadDossierReport } from '../controllers/export.controller.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

// Route: /api/export/download/:hs_no
// Requires authentication - this PDF contains full dossier details
// (address, relatives, vehicles, criminal history) and must not be
// publicly downloadable.
router.get('/download/:hs_no', protect, downloadDossierReport);

export default router;
