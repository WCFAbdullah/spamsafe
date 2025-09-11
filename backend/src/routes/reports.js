const express = require("express");
const { authenticateToken, checkPermission } = require("../middleware/auth");
const reportController = require("../controllers/reportController");

const router = express.Router();

// Get report by ID
router.get(
  "/:reportId",
  authenticateToken,
  checkPermission("view_reports"),
  reportController.getReportById
);

// Get user's reports
router.get(
  "/",
  authenticateToken,
  checkPermission("view_reports"),
  reportController.getUserReports
);

// Export report
router.get(
  "/:reportId/export",
  authenticateToken,
  checkPermission("export_reports"),
  reportController.exportReport
);

// Get summary report
router.get(
  "/summary/:analysisId",
  authenticateToken,
  checkPermission("view_reports"),
  reportController.getSummaryReport
);

// Delete report (admin only)
router.delete(
  "/:reportId",
  authenticateToken,
  checkPermission("manage_reports"),
  reportController.deleteReport
);

module.exports = router;
