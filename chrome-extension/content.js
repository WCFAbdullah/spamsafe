// Content script for SpamSafe PDF Scanner
// Monitors page for PDF links and provides visual indicators

(function () {
  "use strict";

  // Configuration
  const CONFIG = {
    scanIndicatorClass: "spamsafe-scan-indicator",
    blockedIndicatorClass: "spamsafe-blocked-indicator",
    safeIndicatorClass: "spamsafe-safe-indicator",
    warningIndicatorClass: "spamsafe-warning-indicator",
  };

  // Track scanned elements
  const scannedElements = new Map();

  // Initialize content script
  function init() {
    console.log("SpamSafe PDF Scanner content script loaded");

    // Scan existing PDF links on page load
    scanExistingPDFLinks();

    // Monitor for new PDF links
    observeNewLinks();

    // Intercept PDF downloads before they start
    interceptPDFDownloads();

    // Add CSS styles
    addStyles();
  }

  // Scan existing PDF links on the page
  function scanExistingPDFLinks() {
    const pdfLinks = document.querySelectorAll(
      'a[href*=".pdf"], a[href*=".PDF"]'
    );
    console.log(`Found ${pdfLinks.length} PDF links on page`);

    pdfLinks.forEach((link) => {
      scanPDFLink(link);
    });
  }

  // Monitor for new PDF links added dynamically
  function observeNewLinks() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            // Check if the added node is a PDF link
            if (node.tagName === "A" && isPDFLink(node)) {
              scanPDFLink(node);
            }

            // Check for PDF links within the added node
            const pdfLinks = node.querySelectorAll
              ? node.querySelectorAll('a[href*=".pdf"], a[href*=".PDF"]')
              : [];
            pdfLinks.forEach((link) => scanPDFLink(link));
          }
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  // Check if a link points to a PDF
  function isPDFLink(element) {
    if (element.tagName !== "A") return false;
    const href = element.getAttribute("href");
    return (
      href &&
      (href.toLowerCase().includes(".pdf") ||
        href.toLowerCase().includes(".PDF"))
    );
  }

  // Scan a PDF link
  async function scanPDFLink(linkElement) {
    const href = linkElement.getAttribute("href");
    const filename = extractFilename(href);

    // Skip if already scanned
    if (scannedElements.has(linkElement)) return;

    // Mark as scanned
    scannedElements.set(linkElement, { status: "scanning" });

    // Add scanning indicator
    addScanIndicator(linkElement);

    try {
      // Perform scan
      const scanResult = await performLinkScan(href, filename);

      // Update indicator based on result
      updateScanIndicator(linkElement, scanResult);

      // Store result
      scannedElements.set(linkElement, {
        status: "completed",
        result: scanResult,
      });
    } catch (error) {
      console.error("Error scanning PDF link:", error);

      // Show warning indicator
      addWarningIndicator(linkElement, "Scan failed");
      scannedElements.set(linkElement, {
        status: "error",
        error: error.message,
      });
    }
  }

  // Extract filename from URL
  function extractFilename(url) {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      const filename = pathname.split("/").pop();
      return filename || "unknown.pdf";
    } catch (error) {
      return "unknown.pdf";
    }
  }

  // Perform link scan - now downloads and scans actual file content
  async function performLinkScan(url, filename) {
    try {
      console.log("Downloading file for real content analysis:", url);

      // Download the actual file content
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to download file: ${response.status}`);
      }

      const fileBlob = await response.blob();
      const fileName = filename || url.split("/").pop() || "document.pdf";

      // Upload file to backend for real analysis
      const formData = new FormData();
      formData.append("file", fileBlob, fileName);

      const scanResponse = await fetch(
        "http://localhost:5003/api/analysis/scan-file",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!scanResponse.ok) {
        throw new Error(`Backend scan failed: ${scanResponse.status}`);
      }

      const scanResult = await scanResponse.json();
      console.log("Real file scan result:", scanResult);

      if (scanResult.success && scanResult.data) {
        return scanResult.data;
      } else {
        throw new Error("Invalid scan result from backend");
      }
    } catch (error) {
      console.log(
        "Real file scanning failed, using heuristic analysis:",
        error.message
      );

      // Fallback to heuristic analysis
      return performHeuristicAnalysis(url, filename);
    }
  }

  // Basic heuristic analysis
  function performHeuristicAnalysis(url, filename) {
    const urlLower = url.toLowerCase();
    const filenameLower = filename.toLowerCase();

    let riskScore = 0;
    const warnings = [];

    // Check for suspicious patterns in filename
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
      "statement",
      "receipt",
      "bill",
      "overdue",
      "final notice",
    ];

    suspiciousPatterns.forEach((pattern) => {
      if (filenameLower.includes(pattern)) {
        riskScore += 10;
        warnings.push(`Suspicious filename pattern: "${pattern}"`);
      }
    });

    // Check for suspicious domains
    const suspiciousDomains = ["bit.ly", "tinyurl.com", "short.link", "t.co"];
    suspiciousDomains.forEach((domain) => {
      if (urlLower.includes(domain)) {
        riskScore += 15;
        warnings.push(`Suspicious domain: "${domain}"`);
      }
    });

    // Check for very long URLs (potential obfuscation)
    if (url.length > 200) {
      riskScore += 5;
      warnings.push("Unusually long URL");
    }

    // Check for multiple redirects
    if (urlLower.includes("redirect") || urlLower.includes("go.php")) {
      riskScore += 10;
      warnings.push("Potential redirect URL");
    }

    return {
      isMalicious: riskScore > 25,
      riskScore: Math.min(riskScore, 100),
      warnings: warnings,
      method: "heuristic",
      timestamp: new Date().toISOString(),
    };
  }

  // Add scanning indicator
  function addScanIndicator(element) {
    const indicator = document.createElement("span");
    indicator.className = CONFIG.scanIndicatorClass;
    indicator.innerHTML = "🔍 Scanning...";
    indicator.style.cssText = `
      position: absolute;
      background: #ff9800;
      color: white;
      padding: 2px 6px;
      border-radius: 3px;
      font-size: 10px;
      z-index: 1000;
      margin-left: 5px;
      transform: none !important;
      writing-mode: horizontal-tb !important;
      text-orientation: mixed !important;
      direction: ltr !important;
      unicode-bidi: normal !important;
    `;

    element.style.position = "relative";
    element.appendChild(indicator);
  }

  // Update scan indicator based on result
  function updateScanIndicator(element, result) {
    const indicator = element.querySelector(`.${CONFIG.scanIndicatorClass}`);
    if (!indicator) return;

    if (result.isMalicious) {
      indicator.className = CONFIG.blockedIndicatorClass;
      indicator.innerHTML = "⚠️ Blocked";
      indicator.style.background = "#f44336";

      // Add click handler to show details
      indicator.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        showScanDetails(element, result);
      });
    } else if (result.riskScore > 10) {
      indicator.className = CONFIG.warningIndicatorClass;
      indicator.innerHTML = "⚠️ Caution";
      indicator.style.background = "#ff9800";

      indicator.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        showScanDetails(element, result);
      });
    } else {
      indicator.className = CONFIG.safeIndicatorClass;
      indicator.innerHTML = "✓ Safe";
      indicator.style.background = "#4caf50";
    }
  }

  // Add warning indicator
  function addWarningIndicator(element, message) {
    const indicator = document.createElement("span");
    indicator.className = CONFIG.warningIndicatorClass;
    indicator.innerHTML = `⚠️ ${message}`;
    indicator.style.cssText = `
      position: absolute;
      background: #ff9800;
      color: white;
      padding: 2px 6px;
      border-radius: 3px;
      font-size: 10px;
      z-index: 1000;
      margin-left: 5px;
      transform: none !important;
      writing-mode: horizontal-tb !important;
      text-orientation: mixed !important;
      direction: ltr !important;
      unicode-bidi: normal !important;
    `;

    element.style.position = "relative";
    element.appendChild(indicator);
  }

  // Show scan details in a tooltip
  function showScanDetails(element, result) {
    // Remove existing tooltip
    const existingTooltip = document.querySelector(".spamsafe-tooltip");
    if (existingTooltip) {
      existingTooltip.remove();
    }

    const tooltip = document.createElement("div");
    tooltip.className = "spamsafe-tooltip";
    tooltip.innerHTML = `
      <div class="tooltip-content">
        <h4>PDF Scan Results</h4>
        <p><strong>Status:</strong> ${
          result.isMalicious ? "Malicious" : "Safe"
        }</p>
        <p><strong>Risk Score:</strong> ${result.riskScore}/100</p>
        ${
          result.warnings.length > 0
            ? `
          <p><strong>Warnings:</strong></p>
          <ul>
            ${result.warnings.map((warning) => `<li>${warning}</li>`).join("")}
          </ul>
        `
            : ""
        }
        <p><strong>Method:</strong> ${result.method}</p>
      </div>
    `;

    tooltip.style.cssText = `
      position: absolute;
      background: white;
      border: 1px solid #ccc;
      border-radius: 5px;
      padding: 10px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      z-index: 10000;
      max-width: 300px;
      font-size: 12px;
    `;

    document.body.appendChild(tooltip);

    // Position tooltip
    const rect = element.getBoundingClientRect();
    tooltip.style.left = `${rect.right + 10}px`;
    tooltip.style.top = `${rect.top}px`;

    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (tooltip.parentNode) {
        tooltip.remove();
      }
    }, 5000);
  }

  // Intercept PDF downloads before they start
  function interceptPDFDownloads() {
    // Override click events on PDF links to scan before download
    document.addEventListener("click", async (event) => {
      const link = event.target.closest("a");
      if (!link) return;

      const href = link.getAttribute("href");
      if (!href) return;

      // Check if it's a PDF link
      if (
        href.toLowerCase().includes(".pdf") ||
        link.textContent.toLowerCase().includes("pdf") ||
        link.getAttribute("download")?.toLowerCase().includes(".pdf")
      ) {
        event.preventDefault();
        event.stopPropagation();

        console.log("PDF download intercepted:", href);

        // Show scanning indicator
        const originalText = link.textContent;
        link.textContent = "🔍 Scanning PDF...";
        link.style.pointerEvents = "none";

        try {
          // Download the file for scanning
          const response = await fetch(href);
          if (!response.ok) {
            throw new Error(`Failed to download: ${response.status}`);
          }

          const fileBlob = await response.blob();
          const fileName =
            link.getAttribute("download") ||
            href.split("/").pop() ||
            "document.pdf";

          console.log(
            "Downloaded file for scanning:",
            fileName,
            "Size:",
            fileBlob.size
          );

          // Upload file to backend for analysis
          const formData = new FormData();
          formData.append("file", fileBlob, fileName);

          console.log(
            "Uploading file to backend for comprehensive analysis..."
          );

          const scanResponse = await fetch(
            "http://localhost:5003/api/analysis/scan-file",
            {
              method: "POST",
              body: formData,
            }
          );

          if (!scanResponse.ok) {
            throw new Error(`Scan failed: ${scanResponse.status}`);
          }

          const scanResult = await scanResponse.json();
          console.log("Real file content scan result:", scanResult);

          if (scanResult.success && scanResult.data) {
            const result = scanResult.data;

            if (result.isMalicious) {
              // Block the download
              link.textContent = "⚠️ Blocked - Malicious PDF";
              link.style.color = "#f44336";
              link.style.backgroundColor = "#ffebee";

              // Notify background script about malicious file
              chrome.runtime.sendMessage({
                action: "maliciousFileDetected",
                url: href,
                result: result,
              });

              // Show detailed warning
              showDetailedWarning(link, result);
            } else {
              // Allow the download
              link.textContent = "✓ Safe - Downloading...";
              link.style.color = "#4caf50";
              link.style.backgroundColor = "#e8f5e8";

              // Notify background script about safe file
              chrome.runtime.sendMessage({
                action: "safeFileDetected",
                url: href,
                result: result,
              });

              // Proceed with download
              setTimeout(() => {
                window.open(href, "_blank");
                link.textContent = originalText;
                link.style.pointerEvents = "auto";
                link.style.color = "";
                link.style.backgroundColor = "";
              }, 1000);
            }
          } else {
            throw new Error("Invalid scan result");
          }
        } catch (error) {
          console.error("Error scanning PDF:", error);

          // On error, allow download with warning
          link.textContent = "⚠️ Could not scan - Proceed with caution";
          link.style.color = "#ff9800";
          link.style.backgroundColor = "#fff3e0";

          // Allow download after delay
          setTimeout(() => {
            window.open(href, "_blank");
            link.textContent = originalText;
            link.style.pointerEvents = "auto";
            link.style.color = "";
            link.style.backgroundColor = "";
          }, 2000);
        }
      }
    });
  }

  // Show detailed warning for malicious files
  function showDetailedWarning(link, scanResult) {
    const warningDiv = document.createElement("div");
    warningDiv.className = "spamsafe-malicious-warning";
    warningDiv.innerHTML = `
      <div style="
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) !important;
        background: #f44336;
        color: white;
        padding: 20px;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        z-index: 10000;
        max-width: 400px;
        text-align: center;
        writing-mode: horizontal-tb !important;
        text-orientation: mixed !important;
        direction: ltr !important;
        unicode-bidi: normal !important;
      ">
        <h3 style="margin: 0 0 10px 0; transform: none !important; writing-mode: horizontal-tb !important; text-orientation: mixed !important; direction: ltr !important; unicode-bidi: normal !important;">⚠️ Malicious PDF Detected</h3>
        <p style="margin: 0 0 10px 0; transform: none !important; writing-mode: horizontal-tb !important; text-orientation: mixed !important; direction: ltr !important; unicode-bidi: normal !important;">This PDF file has been identified as potentially malicious.</p>
        <p style="margin: 0 0 15px 0; font-size: 14px; transform: none !important; writing-mode: horizontal-tb !important; text-orientation: mixed !important; direction: ltr !important; unicode-bidi: normal !important;">Risk Score: ${
          scanResult.riskScore
        }/100</p>
        ${
          scanResult.warnings && scanResult.warnings.length > 0
            ? `
          <div style="margin: 10px 0; transform: none !important; writing-mode: horizontal-tb !important; text-orientation: mixed !important; direction: ltr !important; unicode-bidi: normal !important;">
            <strong>Warnings:</strong>
            <ul style="text-align: left; margin: 5px 0; transform: none !important; writing-mode: horizontal-tb !important; text-orientation: mixed !important; direction: ltr !important; unicode-bidi: normal !important;">
              ${scanResult.warnings
                .map(
                  (warning) =>
                    `<li style="transform: none !important; writing-mode: horizontal-tb !important; text-orientation: mixed !important; direction: ltr !important; unicode-bidi: normal !important;">${warning}</li>`
                )
                .join("")}
            </ul>
          </div>
        `
            : ""
        }
        <button onclick="this.parentElement.parentElement.remove()" style="
          background: white;
          color: #f44336;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
          font-weight: bold;
          transform: none !important;
          writing-mode: horizontal-tb !important;
          text-orientation: mixed !important;
          direction: ltr !important;
          unicode-bidi: normal !important;
        ">Close</button>
      </div>
    `;

    document.body.appendChild(warningDiv);

    // Auto-remove after 10 seconds
    setTimeout(() => {
      if (warningDiv.parentNode) {
        warningDiv.remove();
      }
    }, 10000);
  }

  // Add CSS styles
  function addStyles() {
    const style = document.createElement("style");
    style.textContent = `
      .spamsafe-scan-indicator,
      .spamsafe-blocked-indicator,
      .spamsafe-safe-indicator,
      .spamsafe-warning-indicator {
        cursor: pointer;
        transition: all 0.3s ease;
        transform: none !important;
        writing-mode: horizontal-tb !important;
        text-orientation: mixed !important;
        direction: ltr !important;
        unicode-bidi: normal !important;
      }
      
      .spamsafe-tooltip {
        font-family: Arial, sans-serif;
        transform: none !important;
        writing-mode: horizontal-tb !important;
        text-orientation: mixed !important;
        direction: ltr !important;
        unicode-bidi: normal !important;
      }
      
      .spamsafe-tooltip .tooltip-content h4 {
        margin: 0 0 8px 0;
        color: #333;
        font-size: 14px;
        transform: none !important;
        writing-mode: horizontal-tb !important;
        text-orientation: mixed !important;
        direction: ltr !important;
        unicode-bidi: normal !important;
      }
      
      .spamsafe-tooltip .tooltip-content p {
        margin: 4px 0;
        color: #666;
        font-size: 11px;
        transform: none !important;
        writing-mode: horizontal-tb !important;
        text-orientation: mixed !important;
        direction: ltr !important;
        unicode-bidi: normal !important;
      }
      
      .spamsafe-tooltip .tooltip-content ul {
        margin: 4px 0;
        padding-left: 15px;
        transform: none !important;
        writing-mode: horizontal-tb !important;
        text-orientation: mixed !important;
        direction: ltr !important;
        unicode-bidi: normal !important;
      }
      
      .spamsafe-tooltip .tooltip-content li {
        font-size: 11px;
        color: #666;
        transform: none !important;
        writing-mode: horizontal-tb !important;
        text-orientation: mixed !important;
        direction: ltr !important;
        unicode-bidi: normal !important;
      }

      .spamsafe-malicious-warning {
        font-family: Arial, sans-serif;
        transform: none !important;
        writing-mode: horizontal-tb !important;
        text-orientation: mixed !important;
        direction: ltr !important;
        unicode-bidi: normal !important;
      }

      .spamsafe-malicious-warning * {
        transform: none !important;
        writing-mode: horizontal-tb !important;
        text-orientation: mixed !important;
        direction: ltr !important;
        unicode-bidi: normal !important;
      }
    `;
    document.head.appendChild(style);
  }

  // Initialize when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
