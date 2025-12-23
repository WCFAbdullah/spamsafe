#!/usr/bin/env node

// Test script to verify real file scanning works
const FormData = require("form-data");
const fs = require("fs");
const fetch = require("node-fetch");

async function testFileScanning() {
  console.log("🧪 Testing real file scanning...");

  try {
    // Create a test PDF file (you can replace this with an actual malicious PDF)
    const testFilePath = "./test-malicious.pdf";

    if (!fs.existsSync(testFilePath)) {
      console.log(
        "❌ Test file not found. Please place a test PDF file at:",
        testFilePath
      );
      return;
    }

    // Create FormData
    const formData = new FormData();
    formData.append(
      "file",
      fs.createReadStream(testFilePath),
      "test-malicious.pdf"
    );

    console.log("📤 Uploading file to backend for scanning...");

    // Send to backend
    const response = await fetch(
      "http://localhost:5003/api/analysis/scan-file",
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error(`Backend error: ${response.status}`);
    }

    const result = await response.json();
    console.log("📊 Scan result:", JSON.stringify(result, null, 2));

    if (result.success && result.data) {
      const data = result.data;
      console.log("\n🔍 Analysis Results:");
      console.log(`   Is Malicious: ${data.isMalicious}`);
      console.log(`   Risk Score: ${data.riskScore}/100`);
      console.log(`   Method: ${data.method}`);
      console.log(`   Threat Type: ${data.threatType || "N/A"}`);
      console.log(`   Severity: ${data.severity || "N/A"}`);

      if (data.warnings && data.warnings.length > 0) {
        console.log("\n⚠️  Warnings:");
        data.warnings.forEach((warning) => console.log(`   - ${warning}`));
      }

      if (data.isMalicious) {
        console.log("\n🚫 File would be BLOCKED by the extension");
      } else {
        console.log("\n✅ File would be ALLOWED by the extension");
      }
    } else {
      console.log("❌ Invalid response from backend");
    }
  } catch (error) {
    console.error("❌ Test failed:", error.message);
  }
}

// Run the test
testFileScanning();
