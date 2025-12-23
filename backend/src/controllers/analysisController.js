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

  // Public endpoint for Chrome extension PDF scanning
  async scanPDF(req, res) {
    try {
      const { url, filename, analysisType = "url_analysis" } = req.body;

      if (!url) {
        return res.status(400).json({
          success: false,
          error: "URL is required",
          message: "Please provide a URL to scan",
        });
      }

      console.log(`🔍 Chrome extension scanning: ${url}`);

      // For blob URLs from GitHub, we need to use a different approach
      if (
        url.includes("blob:") &&
        (url.includes("github.com") || url.includes("github"))
      ) {
        // For GitHub blob URLs, we'll use enhanced heuristic analysis
        // that includes more sophisticated pattern matching
        const result = await analysisService.performEnhancedHeuristicAnalysis(
          url,
          filename
        );

        res.json({
          success: true,
          data: result,
          method: "enhanced_heuristic",
          timestamp: new Date().toISOString(),
        });
      } else {
        // For regular URLs, try to use full analysis if possible
        try {
          const result = await analysisService.analyzeUrl(url);
          res.json({
            success: true,
            data: {
              isMalicious: result.threat_type !== null,
              riskScore: result.confidence_score || 0,
              warnings: result.threat_type
                ? [`Threat detected: ${result.threat_type}`]
                : [],
              method: "full_analysis",
              timestamp: new Date().toISOString(),
            },
            timestamp: new Date().toISOString(),
          });
        } catch (error) {
          console.log(
            "Full analysis failed, falling back to heuristic:",
            error.message
          );
          // Fallback to heuristic analysis
          const result = await analysisService.performHeuristicAnalysis(
            url,
            filename
          );
          res.json({
            success: true,
            data: result,
            method: "heuristic_fallback",
            timestamp: new Date().toISOString(),
          });
        }
      }
    } catch (error) {
      console.error("Error in scanPDF:", error);
      res.status(500).json({
        success: false,
        error: "Internal server error",
        message: "Failed to scan PDF",
      });
    }
  }

  // Public endpoint for Chrome extension file scanning (no auth required)
  async scanFileForExtension(req, res) {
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

        const fileData = req.file;
        console.log(`🔍 Chrome extension file scanning: ${fileData.originalname}`);

        // Validate file
        if (!fileData.originalname || !fileData.filename || !fileData.path) {
          return res.status(400).json({
            success: false,
            message: "Invalid file data",
          });
        }

        try {
          // Start comprehensive file analysis
          const result = await analysisService.createAnalysis(fileData, null); // No user ID for extension

          // Wait for analysis to complete (with timeout)
          const analysisId = result.analysis.id;
          let analysisComplete = false;
          let attempts = 0;
          const maxAttempts = 30; // 5 minutes max

          while (!analysisComplete && attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
            
            try {
              const analysis = await analysisService.getAnalysisById(analysisId, null);
              if (analysis.status === "Completed" || analysis.status === "Failed") {
                analysisComplete = true;
                
                // Determine if file is malicious based on analysis results
                const isMalicious = analysis.threat_type && 
                  (analysis.threat_type.includes("Malware") || 
                   analysis.threat_type.includes("High Risk") ||
                   analysis.threat_type.includes("Critical") ||
                   analysis.severity === "Critical" ||
                   analysis.severity === "High");

                const riskScore = analysis.confidence_score || 0;
                const warnings = [];

                // Add warnings based on analysis results
                if (analysis.static_analysis?.content_analysis?.suspicious_keywords) {
                  warnings.push(...analysis.static_analysis.content_analysis.suspicious_keywords.map(k => `Suspicious keyword: ${k}`));
                }

                if (analysis.api_results?.virusTotal && !analysis.api_results.virusTotal.error) {
                  const vtResult = analysis.api_results.virusTotal;
                  if (vtResult.data?.attributes?.last_analysis_stats) {
                    const stats = vtResult.data.attributes.last_analysis_stats;
                    const positiveCount = stats.malicious + stats.suspicious;
                    const totalCount = stats.malicious + stats.suspicious + stats.undetected + stats.harmless;
                    if (positiveCount > 0) {
                      warnings.push(`VirusTotal: ${positiveCount}/${totalCount} engines detected threats`);
                    }
                  }
                }

                res.json({
                  success: true,
                  data: {
                    isMalicious: isMalicious,
                    riskScore: riskScore,
                    warnings: warnings,
                    method: "comprehensive_file_analysis",
                    timestamp: new Date().toISOString(),
                    analysisId: analysisId,
                    threatType: analysis.threat_type,
                    severity: analysis.severity,
                    cached: result.cached
                  },
                  timestamp: new Date().toISOString(),
                });
                return;
              }
            } catch (checkError) {
              console.log(`Analysis check attempt ${attempts + 1} failed:`, checkError.message);
            }
            
            attempts++;
          }

          // Timeout - return partial results
          res.json({
            success: true,
            data: {
              isMalicious: false,
              riskScore: 0,
              warnings: ["Analysis timeout - file allowed with caution"],
              method: "timeout",
              timestamp: new Date().toISOString(),
              analysisId: analysisId,
            },
            timestamp: new Date().toISOString(),
          });

        } catch (error) {
          console.error("Error in file analysis:", error);
          res.status(500).json({
            success: false,
            error: "File analysis failed",
            message: error.message,
          });
        }
      });
    } catch (error) {
      console.error("Error in scanFileForExtension:", error);
      res.status(500).json({
        success: false,
        error: "Internal server error",
        message: "Failed to scan file",
      });
    }
  }
}

module.exports = new AnalysisController();
