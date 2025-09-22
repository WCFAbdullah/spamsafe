const analysisService = require("../services/analysisService");
const multer = require("multer");
const path = require("path");
const fs = require("fs-extra");

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../../uploads");
    await fs.ensureDir(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const fileFilter = (req, file, cb) => {
  // Allow common document and text file types
  const allowedTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/plain",
    "text/html",
    "application/rtf",
    "application/xml",
    "text/xml",
    "application/json",
    "text/csv",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("File type not allowed"), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
});

class AnalysisController {
  /**
   * Upload and analyze a file
   */
  async analyzeFile(req, res) {
    try {
      // Use multer middleware for file upload
      upload.single("file")(req, res, async (err) => {
        if (err) {
          return res.status(400).json({
            success: false,
            message: err.message || "File upload failed",
          });
        }

        if (!req.file) {
          return res.status(400).json({
            success: false,
            message: "No file provided",
          });
        }

        const userId = req.user?.id;
        const fileData = req.file;

        // Validate file
        if (!fileData.originalname || !fileData.filename || !fileData.path) {
          return res.status(400).json({
            success: false,
            message: "Invalid file data",
          });
        }

        // Start analysis
        const result = await analysisService.createAnalysis(fileData, userId);

        res.status(200).json({
          success: true,
          message: result.message,
          analysis: result.analysis,
          cached: result.cached,
        });
      });
    } catch (error) {
      console.error("Analysis controller error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  /**
   * Get analysis history for the authenticated user
   */
  async getAnalysisHistory(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20 } = req.query;

      const result = await analysisService.getAnalysisHistory(
        userId,
        parseInt(page),
        parseInt(limit)
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error("Get analysis history error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch analysis history",
      });
    }
  }

  /**
   * Get a specific analysis by ID
   */
  async getAnalysisById(req, res) {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const analysis = await analysisService.getAnalysisById(
        parseInt(id),
        userId
      );

      res.status(200).json({
        success: true,
        data: analysis,
      });
    } catch (error) {
      console.error("Get analysis by ID error:", error);

      if (error.message === "Analysis not found") {
        res.status(404).json({
          success: false,
          message: "Analysis not found",
        });
      } else {
        res.status(500).json({
          success: false,
          message: "Failed to fetch analysis",
        });
      }
    }
  }

  /**
   * Delete an analysis and associated files
   */
  async deleteAnalysis(req, res) {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const analysis = await analysisService.getAnalysisById(
        parseInt(id),
        userId
      );

      if (!analysis) {
        return res.status(404).json({
          success: false,
          message: "Analysis not found",
        });
      }

      // Delete the uploaded file
      if (analysis.file_path && (await fs.pathExists(analysis.file_path))) {
        await fs.remove(analysis.file_path);
      }

      // Delete the analysis record
      await analysis.destroy();

      res.status(200).json({
        success: true,
        message: "Analysis deleted successfully",
      });
    } catch (error) {
      console.error("Delete analysis error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete analysis",
      });
    }
  }

  /**
   * Get supported file types
   */
  async getSupportedFileTypes(req, res) {
    try {
      const supportedTypes = [
        {
          mimeType: "application/pdf",
          extension: ".pdf",
          name: "PDF Document",
          description: "Portable Document Format files",
        },
        {
          mimeType: "application/msword",
          extension: ".doc",
          name: "Word Document",
          description: "Microsoft Word documents",
        },
        {
          mimeType:
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          extension: ".docx",
          name: "Word Document (Modern)",
          description: "Modern Microsoft Word documents",
        },
        {
          mimeType: "application/vnd.ms-excel",
          extension: ".xls",
          name: "Excel Spreadsheet",
          description: "Microsoft Excel spreadsheets",
        },
        {
          mimeType:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          extension: ".xlsx",
          name: "Excel Spreadsheet (Modern)",
          description: "Modern Microsoft Excel spreadsheets",
        },
        {
          mimeType: "text/plain",
          extension: ".txt",
          name: "Text File",
          description: "Plain text files",
        },
        {
          mimeType: "text/html",
          extension: ".html",
          name: "HTML File",
          description: "Hypertext Markup Language files",
        },
        {
          mimeType: "application/rtf",
          extension: ".rtf",
          name: "Rich Text Format",
          description: "Rich Text Format documents",
        },
        {
          mimeType: "application/xml",
          extension: ".xml",
          name: "XML File",
          description: "Extensible Markup Language files",
        },
        {
          mimeType: "text/xml",
          extension: ".xml",
          name: "XML File (Text)",
          description: "Text-based XML files",
        },
        {
          mimeType: "application/json",
          extension: ".json",
          name: "JSON File",
          description: "JavaScript Object Notation files",
        },
        {
          mimeType: "text/csv",
          extension: ".csv",
          name: "CSV File",
          description: "Comma-separated values files",
        },
      ];

      res.status(200).json({
        success: true,
        data: supportedTypes,
      });
    } catch (error) {
      console.error("Get supported file types error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch supported file types",
      });
    }
  }
}

module.exports = new AnalysisController();
