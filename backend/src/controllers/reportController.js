const { Report, Analysis, User, Role } = require("../models");
const { Op } = require("sequelize");

class ReportController {
  // Get report by ID
  async getReportById(req, res) {
    try {
      const { reportId } = req.params;
      const userId = req.user.id;

      const report = await Report.findOne({
        where: { id: reportId },
        include: [
          {
            model: Analysis,
            as: "analysis",
            include: [
              {
                model: User,
                as: "user",
                attributes: ["id", "username", "email"],
              },
            ],
          },
        ],
      });

      if (!report) {
        return res.status(404).json({
          error: "Report not found",
          message: "Report not found or access denied",
        });
      }

      // Check access permissions
      const user = await User.findByPk(userId, {
        include: [
          {
            model: Role,
            as: "roles",
            through: { attributes: [] },
          },
        ],
      });

      const hasAccess =
        report.analysis.user_id === userId ||
        user.roles.some((role) =>
          ["admin", "analyst"].includes(role.role_name)
        );

      if (!hasAccess) {
        return res.status(403).json({
          error: "Access denied",
          message: "You do not have permission to view this report",
        });
      }

      res.json({
        reportId: report.id,
        analysisId: report.analysis_id,
        fileName:
          report.analysis.original_filename || report.analysis.file_name,
        status: report.analysis.status,
        threatType: report.analysis.threat_type,
        severity: report.analysis.severity,
        confidenceScore: report.analysis.confidence_score,
        reportType: report.report_type,
        reportData: report.report_data,
        createdAt: report.created_at,
        updatedAt: report.updated_at,
      });
    } catch (error) {
      console.error("Report fetch error:", error);
      res.status(500).json({
        error: "Report fetch failed",
        message: "Internal server error while fetching report",
      });
    }
  }

  // Get user's reports
  async getUserReports(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 10, threatType, severity } = req.query;
      const offset = (page - 1) * limit;

      // First, get the analysis IDs for this user with filters
      const analysisWhereClause = { user_id: userId };
      if (threatType) analysisWhereClause.threat_type = threatType;
      if (severity) analysisWhereClause.severity = severity;

      const analyses = await Analysis.findAll({
        where: analysisWhereClause,
        attributes: ["id"],
        order: [["created_at", "DESC"]],
        limit: parseInt(limit),
        offset: parseInt(offset),
      });

      const analysisIds = analyses.map((a) => a.id);

      // Then get reports for these analyses
      const { count, rows: reports } = await Report.findAndCountAll({
        where: {
          analysis_id: {
            [Op.in]: analysisIds,
          },
        },
        include: [
          {
            model: Analysis,
            as: "analysis",
            attributes: [
              "id",
              "file_name",
              "original_filename",
              "status",
              "threat_type",
              "severity",
              "confidence_score",
              "created_at",
            ],
          },
        ],
        order: [["created_at", "DESC"]],
      });

      res.json({
        reports: reports.map((report) => ({
          id: report.id,
          analysisId: report.analysis_id,
          reportType: report.report_type,
          createdAt: report.created_at,
          fileName:
            report.analysis?.original_filename || report.analysis?.file_name,
          status: report.analysis?.status,
          threatType: report.analysis?.threat_type,
          severity: report.analysis?.severity,
          confidenceScore: report.analysis?.confidence_score,
        })),
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit),
        },
      });
    } catch (error) {
      console.error("Reports fetch error:", error);
      res.status(500).json({
        error: "Reports fetch failed",
        message: "Internal server error while fetching reports",
      });
    }
  }

  // Export report
  async exportReport(req, res) {
    try {
      const { reportId } = req.params;
      const userId = req.user.id;

      const report = await Report.findOne({
        where: { id: reportId },
        include: [
          {
            model: Analysis,
            as: "analysis",
            include: [
              {
                model: User,
                as: "user",
                attributes: ["id", "username", "email"],
              },
            ],
          },
        ],
      });

      if (!report) {
        return res.status(404).json({
          error: "Report not found",
          message: "Report not found or access denied",
        });
      }

      // Check access permissions
      const user = await User.findByPk(userId, {
        include: [
          {
            model: Role,
            as: "roles",
            through: { attributes: [] },
          },
        ],
      });

      const hasAccess =
        report.analysis.user_id === userId ||
        user.roles.some((role) =>
          ["admin", "analyst"].includes(role.role_name)
        );

      if (!hasAccess) {
        return res.status(403).json({
          error: "Access denied",
          message: "You do not have permission to export this report",
        });
      }

      // Generate export data
      const exportData = {
        reportId: report.id,
        analysisId: report.analysis_id,
        fileName:
          report.analysis.original_filename || report.analysis.file_name,
        status: report.analysis.status,
        threatType: report.analysis.threat_type,
        severity: report.analysis.severity,
        confidenceScore: report.analysis.confidence_score,
        reportData: report.report_data,
        createdAt: report.created_at,
        exportedAt: new Date().toISOString(),
      };

      // Set response headers for download
      res.setHeader("Content-Type", "application/json");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="report-${reportId}.json"`
      );

      res.json(exportData);
    } catch (error) {
      console.error("Report export error:", error);
      res.status(500).json({
        error: "Report export failed",
        message: "Internal server error while exporting report",
      });
    }
  }

  // Get summary report
  async getSummaryReport(req, res) {
    try {
      const { analysisId } = req.params;
      const userId = req.user.id;

      const analysis = await Analysis.findOne({
        where: { id: analysisId },
        include: [
          {
            model: Report,
            as: "report",
          },
          {
            model: User,
            as: "user",
            attributes: ["id", "username", "email"],
          },
        ],
      });

      if (!analysis) {
        return res.status(404).json({
          error: "Analysis not found",
          message: "Analysis not found or access denied",
        });
      }

      // Check access permissions
      const user = await User.findByPk(userId, {
        include: [
          {
            model: Role,
            as: "roles",
            through: { attributes: [] },
          },
        ],
      });

      const hasAccess =
        analysis.user_id === userId ||
        user.roles.some((role) =>
          ["admin", "analyst"].includes(role.role_name)
        );

      if (!hasAccess) {
        return res.status(403).json({
          error: "Access denied",
          message: "You do not have permission to view this summary",
        });
      }

      // Generate summary
      const summary = {
        analysisId: analysis.id,
        fileName: analysis.original_filename || analysis.file_name,
        status: analysis.status,
        threatType: analysis.threat_type,
        severity: analysis.severity,
        confidenceScore: analysis.confidence_score,
        riskLevel: this.getRiskLevel(analysis.severity),
        keyFindings: this.extractKeyFindings(analysis),
        createdAt: analysis.created_at,
        updatedAt: analysis.updated_at,
      };

      res.json(summary);
    } catch (error) {
      console.error("Summary generation error:", error);
      res.status(500).json({
        error: "Summary generation failed",
        message: "Internal server error while generating summary",
      });
    }
  }

  // Delete report (admin only)
  async deleteReport(req, res) {
    try {
      const { reportId } = req.params;

      const report = await Report.findByPk(reportId);
      if (!report) {
        return res.status(404).json({
          error: "Report not found",
          message: "Report not found",
        });
      }

      await report.destroy();

      res.json({
        message: "Report deleted successfully",
      });
    } catch (error) {
      console.error("Delete report error:", error);
      res.status(500).json({
        error: "Failed to delete report",
        message: "Internal server error",
      });
    }
  }

  // Helper methods
  getRiskLevel(severity) {
    const riskLevels = {
      High: {
        level: "Critical",
        description:
          "Immediate action required. High probability of malicious activity.",
        color: "#dc3545",
      },
      Medium: {
        level: "Moderate",
        description: "Caution advised. Suspicious activity detected.",
        color: "#ffc107",
      },
      Low: {
        level: "Minimal",
        description: "Low risk. Minimal suspicious indicators.",
        color: "#28a745",
      },
    };

    return riskLevels[severity] || riskLevels["Low"];
  }

  extractKeyFindings(analysis) {
    const findings = [];

    // Extract threat assessment findings
    if (analysis.threat_type) {
      findings.push({
        type: "Threat Assessment",
        threatType: analysis.threat_type,
        severity: analysis.severity,
        confidenceScore: analysis.confidence_score,
      });
    }

    // Extract sandbox findings
    if (analysis.sandbox_output) {
      findings.push({
        type: "Sandbox Analysis",
        data: analysis.sandbox_output,
      });
    }

    // Extract API findings
    if (analysis.api_results) {
      findings.push({
        type: "API Analysis",
        data: analysis.api_results,
      });
    }

    return findings;
  }
}

module.exports = new ReportController();
