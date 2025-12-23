const express = require("express");
const router = express.Router();
const analysisController = require("../controllers/analysisController");
const { authenticateToken } = require("../middleware/auth");

// Public routes (no authentication required)
router.get("/supported-types", analysisController.getSupportedFileTypes);

// Public analysis endpoints for Chrome extension
router.post("/scan-pdf", analysisController.scanPDF);
router.post("/scan-file", analysisController.scanFileForExtension);

// Apply authentication middleware to all other routes
router.use(authenticateToken);

// File analysis routes
router.post("/analyze", analysisController.analyzeFile);
router.get("/history", analysisController.getAnalysisHistory);
router.get("/:id", analysisController.getAnalysisById);
router.delete("/:id", analysisController.deleteAnalysis);

module.exports = router;
