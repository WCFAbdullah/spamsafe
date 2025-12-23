// Popup script for SpamSafe PDF Scanner
// Handles popup UI interactions and settings

document.addEventListener("DOMContentLoaded", function () {
  // Initialize popup
  initializePopup();

  // Set up event listeners
  setupEventListeners();

  // Load settings and stats
  loadSettings();
  loadStats();
  loadRecentActivity();
  testBackendConnection();
});

// Initialize popup
function initializePopup() {
  console.log("SpamSafe PDF Scanner popup initialized");
}

// Set up event listeners
function setupEventListeners() {
  // Settings toggles
  document
    .getElementById("enabledToggle")
    .addEventListener("change", handleSettingChange);
  document
    .getElementById("notificationsToggle")
    .addEventListener("change", handleSettingChange);
  document
    .getElementById("autoScanToggle")
    .addEventListener("change", handleSettingChange);

  // Backend URL input
  document
    .getElementById("backendUrl")
    .addEventListener("change", handleBackendUrlChange);

  // Action buttons
  document
    .getElementById("clearHistoryBtn")
    .addEventListener("click", handleClearHistory);
  document
    .getElementById("testConnectionBtn")
    .addEventListener("click", handleTestConnection);

  // Footer links
  document
    .getElementById("helpLink")
    .addEventListener("click", handleHelpClick);
  document
    .getElementById("settingsLink")
    .addEventListener("click", handleSettingsClick);
}

// Handle setting changes
function handleSettingChange(event) {
  const setting = event.target.id;
  const value = event.target.checked;

  // Update storage
  chrome.storage.sync.get(["settings"], (result) => {
    const settings = result.settings || {};
    settings[setting.replace("Toggle", "")] = value;

    chrome.storage.sync.set({ settings }, () => {
      console.log("Settings updated:", settings);

      // Send message to background script
      chrome.runtime.sendMessage({
        action: "updateSettings",
        settings: settings,
      });
    });
  });
}

// Handle backend URL change
function handleBackendUrlChange(event) {
  const backendUrl = event.target.value;

  chrome.storage.sync.set({ backendUrl }, () => {
    console.log("Backend URL updated:", backendUrl);

    // Test new connection
    testBackendConnection();
  });
}

// Handle clear history
function handleClearHistory() {
  if (confirm("Are you sure you want to clear all scan history?")) {
    chrome.runtime.sendMessage({ action: "clearHistory" }, (response) => {
      if (response && response.success) {
        loadRecentActivity();
        loadStats();
        showNotification("History cleared successfully");
      }
    });
  }
}

// Handle test connection
function handleTestConnection() {
  testBackendConnection();
}

// Handle help click
function handleHelpClick(event) {
  event.preventDefault();
  // Open help page or show help content
  showHelpModal();
}

// Handle settings click
function handleSettingsClick(event) {
  event.preventDefault();
  // Open settings page or show advanced settings
  showAdvancedSettings();
}

// Load settings from storage
function loadSettings() {
  chrome.storage.sync.get(["settings", "backendUrl"], (result) => {
    const settings = result.settings || {};
    const backendUrl = result.backendUrl || "http://localhost:5000";

    // Update UI
    document.getElementById("enabledToggle").checked =
      settings.enabled !== false;
    document.getElementById("notificationsToggle").checked =
      settings.showNotifications !== false;
    document.getElementById("autoScanToggle").checked =
      settings.autoScan !== false;
    document.getElementById("backendUrl").value = backendUrl;
  });
}

// Load stats from background script
function loadStats() {
  chrome.runtime.sendMessage({ action: "getDownloadHistory" }, (response) => {
    if (response && response.history) {
      const history = response.history;
      const totalScanned = history.length;
      const blockedCount = history.filter(
        (item) => item.status === "blocked"
      ).length;
      const safeCount = history.filter(
        (item) => item.status === "allowed"
      ).length;

      // Update UI
      document.getElementById("totalScanned").textContent = totalScanned;
      document.getElementById("blockedCount").textContent = blockedCount;
      document.getElementById("safeCount").textContent = safeCount;
    }
  });
}

// Load recent activity
function loadRecentActivity() {
  chrome.runtime.sendMessage({ action: "getDownloadHistory" }, (response) => {
    if (response && response.history) {
      const history = response.history.slice(-5).reverse(); // Last 5 items
      const activityList = document.getElementById("activityList");

      if (history.length === 0) {
        activityList.innerHTML =
          '<div class="no-activity">No recent activity</div>';
        return;
      }

      activityList.innerHTML = history
        .map((item) => {
          const statusClass = getStatusClass(item.status);
          const statusIcon = getStatusIcon(item.status);
          const timeAgo = getTimeAgo(item.startTime);

          return `
                    <div class="activity-item">
                        <div class="activity-icon ${statusClass}">${statusIcon}</div>
                        <div class="activity-content">
                            <div class="activity-filename">${
                              item.filename || "Unknown"
                            }</div>
                            <div class="activity-status">${getStatusText(
                              item.status
                            )} • ${timeAgo}</div>
                        </div>
                    </div>
                `;
        })
        .join("");
    }
  });
}

// Test backend connection
async function testBackendConnection() {
  const backendUrl = document.getElementById("backendUrl").value;
  const connectionStatus = document.getElementById("connectionStatus");

  connectionStatus.innerHTML = `
        <span class="status-dot"></span>
        <span class="status-text">Testing connection...</span>
    `;

  try {
    const response = await fetch(`${backendUrl}/api/health`, {
      method: "GET",
      timeout: 5000,
    });

    if (response.ok) {
      connectionStatus.innerHTML = `
                <span class="status-dot connected"></span>
                <span class="status-text">Connected</span>
            `;
    } else {
      throw new Error(`HTTP ${response.status}`);
    }
  } catch (error) {
    console.error("Backend connection test failed:", error);
    connectionStatus.innerHTML = `
            <span class="status-dot disconnected"></span>
            <span class="status-text">Connection failed</span>
        `;
  }
}

// Helper functions
function getStatusClass(status) {
  switch (status) {
    case "blocked":
      return "blocked";
    case "allowed":
      return "safe";
    case "scanning":
      return "scanning";
    case "error":
      return "error";
    default:
      return "unknown";
  }
}

function getStatusIcon(status) {
  switch (status) {
    case "blocked":
      return "⚠️";
    case "allowed":
      return "✓";
    case "scanning":
      return "🔍";
    case "error":
      return "❌";
    default:
      return "❓";
  }
}

function getStatusText(status) {
  switch (status) {
    case "blocked":
      return "Blocked";
    case "allowed":
      return "Safe";
    case "scanning":
      return "Scanning";
    case "error":
      return "Error";
    default:
      return "Unknown";
  }
}

function getTimeAgo(timestamp) {
  if (!timestamp) return "Unknown";

  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function showNotification(message) {
  // Create notification element
  const notification = document.createElement("div");
  notification.className = "notification";
  notification.textContent = message;
  notification.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        background: #4caf50;
        color: white;
        padding: 10px 15px;
        border-radius: 5px;
        z-index: 1000;
        font-size: 12px;
    `;

  document.body.appendChild(notification);

  // Remove after 3 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.remove();
    }
  }, 3000);
}

function showHelpModal() {
  // Simple help modal (in a real implementation, this would be more sophisticated)
  alert(`SpamSafe PDF Scanner Help

Features:
• Automatically scans PDF downloads for malicious content
• Blocks suspicious PDFs before they reach your computer
• Shows visual indicators on PDF links
• Provides detailed scan results

Settings:
• Enable Scanner: Turn the extension on/off
• Show Notifications: Display scan results as notifications
• Auto-scan Links: Automatically scan PDF links on web pages

For more help, visit our documentation.`);
}

function showAdvancedSettings() {
  // Simple advanced settings (in a real implementation, this would open a settings page)
  alert(`Advanced Settings

Backend Configuration:
• Backend URL: URL of the SpamSafe analysis server
• Connection Status: Shows if the backend is reachable

Scan History:
• View all scanned files
• Clear scan history
• Export scan reports

For more advanced settings, visit the extension options page.`);
}

