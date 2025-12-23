// Background script for SpamSafe PDF Scanner
// Handles download events and PDF scanning

// BackendIntegration class definition
class BackendIntegration {
  constructor() {
    this.baseUrl = "http://localhost:5003";
    this.apiKey = null;
    this.isConnected = false;
    this.retryCount = 0;
    this.maxRetries = 3;
  }

  async initialize() {
    try {
      const settings = await this.loadSettings();
      this.baseUrl = settings.backendUrl || this.baseUrl;
      this.apiKey = settings.apiKey;
      await this.testConnection();
      return true;
    } catch (error) {
      console.error("Failed to initialize backend connection:", error);
      return false;
    }
  }

  async loadSettings() {
    return new Promise((resolve) => {
      chrome.storage.sync.get(["backendUrl", "apiKey"], (result) => {
        resolve(result);
      });
    });
  }

  async testConnection() {
    try {
      console.log("Testing backend connection to:", this.baseUrl);
      // Test with a simple endpoint that should exist
      const response = await fetch(
        `${this.baseUrl}/api/analysis/supported-types`,
        {
          method: "GET",
          timeout: 5000,
        }
      );

      if (response.ok) {
        console.log("✅ Backend connection successful");
        this.isConnected = true;
        this.retryCount = 0;
        return true;
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      console.error("❌ Backend connection test failed:", error);
      this.isConnected = false;
      return false;
    }
  }

  async scanPDFByUrl(url, filename) {
    const scanData = {
      url: url,
      filename: filename,
      analysisType: "url_analysis",
      timestamp: new Date().toISOString(),
    };

    try {
      const response = await fetch(`${this.baseUrl}/api/analysis/scan-pdf`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(scanData),
      });

      if (!response.ok) {
        throw new Error(`Backend API error: ${response.status}`);
      }

      const result = await response.json();
      // Extract the data from the response
      return result.data || result;
    } catch (error) {
      console.error("Error calling backend API:", error);
      throw error;
    }
  }
}

const backendIntegration = new BackendIntegration();

// Track pending downloads
const pendingDownloads = new Map();

// Listen for download events
chrome.downloads.onCreated.addListener(async (downloadItem) => {
  console.log("Download detected:", downloadItem);

  // Check if it's a PDF file (by filename, MIME type, or blob URL from GitHub)
  const isPDF =
    (downloadItem.filename &&
      downloadItem.filename.toLowerCase().endsWith(".pdf")) ||
    downloadItem.mime === "application/pdf" ||
    (downloadItem.mime === "application/octet-stream" &&
      downloadItem.filename &&
      downloadItem.filename.toLowerCase().includes("pdf")) ||
    (downloadItem.url &&
      downloadItem.url.includes("blob:") &&
      downloadItem.url.includes("github.com") &&
      downloadItem.fileSize > 0);

  if (isPDF) {
    console.log(
      "PDF download detected:",
      downloadItem.filename || "blob URL from GitHub"
    );

    // For blob URLs, the content script should have already handled the scanning
    // We'll just allow the download to proceed
    if (downloadItem.url.includes("blob:")) {
      console.log(
        "Blob URL detected - content script should have already scanned this file"
      );

      // Update badge to show safe
      chrome.action.setBadgeText({ text: "✓" });
      chrome.action.setBadgeBackgroundColor({ color: "#4caf50" });

      // Store download info
      pendingDownloads.set(downloadItem.id, {
        ...downloadItem,
        status: "allowed",
        scanResult: { isMalicious: false, method: "content_script_handled" },
      });

      return;
    }

    // For regular URLs, perform scanning
    // Store download info
    pendingDownloads.set(downloadItem.id, {
      ...downloadItem,
      status: "scanning",
      startTime: Date.now(),
    });

    // Update badge to show scanning
    chrome.action.setBadgeText({ text: "!" });
    chrome.action.setBadgeBackgroundColor({ color: "#ff9800" });

    try {
      // Scan the PDF
      console.log("Starting PDF scan for:", downloadItem.filename || "unknown");
      const scanResult = await scanPDF(downloadItem);
      console.log("Scan result:", scanResult);

      if (scanResult.isMalicious) {
        // Block the download
        console.log("Malicious PDF detected, blocking download");
        chrome.downloads.cancel(downloadItem.id);

        // Show notification
        chrome.notifications.create({
          type: "basic",
          iconUrl: "icons/icon48.png",
          title: "SpamSafe PDF Scanner",
          message: `Blocked malicious PDF: ${downloadItem.filename}`,
        });

        // Update badge
        chrome.action.setBadgeText({ text: "X" });
        chrome.action.setBadgeBackgroundColor({ color: "#f44336" });

        // Store blocked download info
        pendingDownloads.set(downloadItem.id, {
          ...downloadItem,
          status: "blocked",
          scanResult: scanResult,
        });
      } else {
        // Allow the download
        console.log("PDF is safe, allowing download");
        chrome.action.setBadgeText({ text: "✓" });
        chrome.action.setBadgeBackgroundColor({ color: "#4caf50" });

        // Store safe download info
        pendingDownloads.set(downloadItem.id, {
          ...downloadItem,
          status: "allowed",
          scanResult: scanResult,
        });
      }
    } catch (error) {
      console.error("Error scanning PDF:", error);

      // On error, allow download but show warning
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icons/icon48.png",
        title: "SpamSafe PDF Scanner",
        message: `Could not scan PDF: ${downloadItem.filename}. Download allowed with warning.`,
      });

      chrome.action.setBadgeText({ text: "?" });
      chrome.action.setBadgeBackgroundColor({ color: "#ff9800" });

      pendingDownloads.set(downloadItem.id, {
        ...downloadItem,
        status: "error",
        error: error.message,
      });
    }
  }
});

// Listen for download progress to get file content for blob URLs
chrome.downloads.onChanged.addListener(async (delta) => {
  if (delta.state && delta.state.current === "in_progress") {
    const downloadInfo = pendingDownloads.get(delta.id);
    if (
      downloadInfo &&
      downloadInfo.status === "scanning" &&
      downloadInfo.url.includes("blob:")
    ) {
      try {
        // For blob URLs, we need to get the file content from the download
        // This is a workaround since we can't directly access blob URLs
        console.log("Attempting to scan blob URL file content");

        // Try to get the file content by reading from the download
        const downloadItem = await new Promise((resolve, reject) => {
          chrome.downloads.search({ id: delta.id }, (results) => {
            if (results && results.length > 0) {
              resolve(results[0]);
            } else {
              reject(new Error("Download not found"));
            }
          });
        });

        if (downloadItem && downloadItem.filename) {
          // Try to scan the actual file if it's been downloaded
          const scanResult = await scanDownloadedFile(downloadItem);
          if (scanResult) {
            console.log("Blob file scan result:", scanResult);

            if (scanResult.isMalicious) {
              console.log("Malicious blob file detected, blocking download");
              chrome.downloads.cancel(delta.id);

              chrome.notifications.create({
                type: "basic",
                iconUrl: "icons/icon48.png",
                title: "SpamSafe PDF Scanner",
                message: `Blocked malicious PDF: ${downloadItem.filename}`,
              });

              chrome.action.setBadgeText({ text: "X" });
              chrome.action.setBadgeBackgroundColor({ color: "#f44336" });

              pendingDownloads.set(delta.id, {
                ...downloadInfo,
                status: "blocked",
                scanResult: scanResult,
              });
            } else {
              chrome.action.setBadgeText({ text: "✓" });
              chrome.action.setBadgeBackgroundColor({ color: "#4caf50" });

              pendingDownloads.set(delta.id, {
                ...downloadInfo,
                status: "allowed",
                scanResult: scanResult,
              });
            }
          }
        }
      } catch (error) {
        console.log("Could not scan blob file content:", error.message);
      }
    }
  }
});

// Listen for download completion
chrome.downloads.onChanged.addListener((delta) => {
  if (delta.state && delta.state.current === "complete") {
    const downloadInfo = pendingDownloads.get(delta.id);
    if (downloadInfo) {
      // Clear badge after a delay
      setTimeout(() => {
        chrome.action.setBadgeText({ text: "" });
      }, 3000);
    }
  }
});

// Function to scan a downloaded file
async function scanDownloadedFile(downloadItem) {
  try {
    // Initialize backend if not already done
    if (!backendIntegration.isConnected) {
      await backendIntegration.initialize();
    }

    // Get the file path from the download
    const filePath = downloadItem.filename;
    if (!filePath) {
      throw new Error("No file path available");
    }

    // Read the file content
    const fileContent = await new Promise((resolve, reject) => {
      chrome.downloads.getFileIcon(downloadItem.id, (iconUrl) => {
        // This is a workaround - we can't directly read file content in Chrome extensions
        // We'll need to use a different approach
        reject(new Error("Cannot read file content directly"));
      });
    });

    // For now, we'll use the URL-based scanning as fallback
    return await backendIntegration.scanPDFByUrl(
      downloadItem.url,
      downloadItem.filename
    );
  } catch (error) {
    console.error("Error scanning downloaded file:", error);
    // Fallback to URL scanning
    return await backendIntegration.scanPDFByUrl(
      downloadItem.url,
      downloadItem.filename
    );
  }
}

// Function to scan PDF using backend API - now with real file content scanning
async function scanPDF(downloadItem) {
  try {
    // Initialize backend if not already done
    if (!backendIntegration.isConnected) {
      await backendIntegration.initialize();
    }

    console.log(
      "Attempting to download and scan actual file content:",
      downloadItem.url
    );

    // Always try to download and scan the actual file content
    try {
      const result = await scanFileByDownload(downloadItem);
      return result;
    } catch (downloadError) {
      console.log(
        "File download failed, falling back to URL scanning:",
        downloadError.message
      );

      // For blob URLs, we can't download them directly, so use URL scanning
      if (
        downloadItem.url.includes("blob:") ||
        downloadItem.url.includes("data:")
      ) {
        console.log("Using URL-based scanning for blob/data URL");
        const result = await backendIntegration.scanPDFByUrl(
          downloadItem.url,
          downloadItem.filename
        );
        return result;
      }

      // Fallback to URL scanning for other cases
      const result = await backendIntegration.scanPDFByUrl(
        downloadItem.url,
        downloadItem.filename
      );
      return result;
    }
  } catch (error) {
    console.error("Error calling backend API:", error);

    // Fallback: basic heuristic check
    return performBasicHeuristicCheck(downloadItem);
  }
}

// Function to download and scan a file - now uses real file content analysis
async function scanFileByDownload(downloadItem) {
  try {
    console.log(
      "Downloading file for real content analysis:",
      downloadItem.url
    );

    // Download the file
    const response = await fetch(downloadItem.url);
    if (!response.ok) {
      throw new Error(`Failed to download file: ${response.status}`);
    }

    const fileBlob = await response.blob();
    const fileName = downloadItem.filename || "unknown.pdf";

    console.log(
      "Uploading file to backend for comprehensive analysis:",
      fileName
    );

    // Create FormData for file upload
    const formData = new FormData();
    formData.append("file", fileBlob, fileName);

    // Upload file to backend for real analysis (not just URL analysis)
    const scanResponse = await fetch(
      `${backendIntegration.baseUrl}/api/analysis/scan-file`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!scanResponse.ok) {
      throw new Error(`Backend scan failed: ${scanResponse.status}`);
    }

    const scanResult = await scanResponse.json();
    console.log("Real file content scan result:", scanResult);

    if (scanResult.success && scanResult.data) {
      return scanResult.data;
    } else {
      throw new Error("Invalid scan result from backend");
    }
  } catch (error) {
    console.error("Error in real file content scanning:", error);
    throw error;
  }
}

// Basic heuristic check as fallback
function performBasicHeuristicCheck(downloadItem) {
  const filename = downloadItem.filename.toLowerCase();
  const url = downloadItem.url.toLowerCase();

  // Basic heuristics for suspicious PDFs
  const suspiciousPatterns = [
    "invoice",
    "payment",
    "urgent",
    "immediate",
    "action required",
    "suspended",
    "locked",
    "verify",
    "confirm",
    "update",
  ];

  const suspiciousExtensions = [".exe", ".scr", ".bat", ".cmd"];

  let riskScore = 0;

  // Check filename for suspicious patterns
  suspiciousPatterns.forEach((pattern) => {
    if (filename.includes(pattern)) riskScore += 10;
  });

  // Check for suspicious file extensions in URL
  suspiciousExtensions.forEach((ext) => {
    if (url.includes(ext)) riskScore += 20;
  });

  // Check for suspicious domains
  const suspiciousDomains = ["bit.ly", "tinyurl.com", "short.link"];
  suspiciousDomains.forEach((domain) => {
    if (url.includes(domain)) riskScore += 15;
  });

  return {
    isMalicious: riskScore > 30,
    riskScore: riskScore,
    reason:
      riskScore > 30
        ? "Suspicious patterns detected"
        : "No suspicious patterns found",
    method: "heuristic",
  };
}

// Handle extension installation
chrome.runtime.onInstalled.addListener(async () => {
  console.log("SpamSafe PDF Scanner installed");

  // Initialize backend integration
  await backendIntegration.initialize();

  // Set default settings
  chrome.storage.sync.set({
    enabled: true,
    autoScan: true,
    showNotifications: true,
    backendUrl: "http://localhost:5003",
  });
});

// Handle messages from popup and content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getDownloadHistory") {
    const history = Array.from(pendingDownloads.values());
    sendResponse({ history });
  } else if (request.action === "clearHistory") {
    pendingDownloads.clear();
    sendResponse({ success: true });
  } else if (request.action === "updateSettings") {
    chrome.storage.sync.set(request.settings);
    sendResponse({ success: true });
  } else if (request.action === "maliciousFileDetected") {
    console.log("Content script detected malicious file:", request.url);

    // Show notification
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon48.png",
      title: "SpamSafe PDF Scanner",
      message: `Blocked malicious PDF: ${request.url}`,
    });

    // Update badge
    chrome.action.setBadgeText({ text: "X" });
    chrome.action.setBadgeBackgroundColor({ color: "#f44336" });

    sendResponse({ success: true });
  } else if (request.action === "safeFileDetected") {
    console.log("Content script detected safe file:", request.url);

    // Update badge
    chrome.action.setBadgeText({ text: "✓" });
    chrome.action.setBadgeBackgroundColor({ color: "#4caf50" });

    sendResponse({ success: true });
  }
});
