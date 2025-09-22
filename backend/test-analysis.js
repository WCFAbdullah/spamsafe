#!/usr/bin/env node

/**
 * Test script to demonstrate SpamSafe Analyzer with missing API keys
 * This shows how the system gracefully handles missing API keys and continues analysis
 */

// Load environment variables
require("dotenv").config();

const analysisService = require("./src/services/analysisService");

async function testAnalysisWithMissingKeys() {
  console.log("🧪 Testing SpamSafe Analyzer with missing API keys\n");

  // Test URL (replace with a real suspicious URL for testing)
  const testUrl = "https://example.com/suspicious-page";

  console.log(`🔍 Testing URL: ${testUrl}\n`);

  try {
    console.log("📋 Starting analysis...\n");

    // Run analysis
    const result = await analysisService.analyzeUrl(testUrl, 1);

    console.log("✅ Analysis completed successfully!\n");
    console.log("📊 Analysis Results:");
    console.log("===================");
    console.log(`Analysis ID: ${result.analysisId}`);
    console.log(`Report ID: ${result.reportId}`);
    console.log(`Threat Type: ${result.threatAssessment.threatType}`);
    console.log(`Severity: ${result.threatAssessment.severity}`);
    console.log(
      `Confidence Score: ${result.threatAssessment.confidenceScore}%`
    );
    console.log(`Threat Score: ${result.threatAssessment.threatScore}/100`);

    console.log("\n🔍 Evidence Found:");
    console.log("==================");
    if (result.threatAssessment.evidence.length > 0) {
      result.threatAssessment.evidence.forEach((evidence, index) => {
        console.log(`${index + 1}. ${evidence}`);
      });
    } else {
      console.log("No specific evidence found");
    }

    console.log("\n🛡️ Security Recommendations:");
    console.log("============================");
    if (result.threatAssessment.recommendations) {
      result.threatAssessment.recommendations.forEach((rec, index) => {
        console.log(`${index + 1}. [${rec.priority}] ${rec.action}`);
        console.log(`   ${rec.description}`);
        console.log(`   Technical: ${rec.technical}\n`);
      });
    }

    console.log("\n📈 API Services Status:");
    console.log("======================");
    const apiResults = result.results.api;

    if (apiResults.virusTotal) {
      if (apiResults.virusTotal.skipped) {
        console.log("❌ VirusTotal: Skipped (API key not configured)");
      } else if (apiResults.virusTotal.error) {
        console.log(`❌ VirusTotal: Failed - ${apiResults.virusTotal.error}`);
      } else {
        console.log("✅ VirusTotal: Analysis completed");
      }
    }

    if (apiResults.phishTank) {
      if (apiResults.phishTank.skipped) {
        console.log("❌ PhishTank: Skipped (API key not configured)");
      } else if (apiResults.phishTank.error) {
        console.log(`❌ PhishTank: Failed - ${apiResults.phishTank.error}`);
      } else {
        console.log("✅ PhishTank: Analysis completed");
      }
    }

    if (apiResults.otx) {
      if (apiResults.otx.skipped) {
        console.log("❌ OTX AlienVault: Skipped (API key not configured)");
      } else if (apiResults.otx.error) {
        console.log(`❌ OTX AlienVault: Failed - ${apiResults.otx.error}`);
      } else {
        console.log("✅ OTX AlienVault: Analysis completed");
      }
    }

    console.log("\n🎯 Sandbox Analysis:");
    console.log("===================");
    const sandboxResults = result.results.sandbox;
    if (sandboxResults && sandboxResults.method) {
      console.log(`Method: ${sandboxResults.method}`);
      console.log(`Status: ${sandboxResults.status}`);
      if (sandboxResults.findings && sandboxResults.findings.length > 0) {
        console.log(`Findings: ${sandboxResults.findings.length} items`);
      } else {
        console.log("Findings: None");
      }
    } else {
      console.log("Sandbox analysis not available");
    }

    console.log("\n✨ Summary:");
    console.log("===========");
    console.log(
      "The analysis completed successfully even with missing API keys!"
    );
    console.log(
      "The system used available services (sandbox analysis) to provide threat assessment."
    );
    console.log(
      "To get more comprehensive results, configure the missing API keys in your .env file."
    );
  } catch (error) {
    console.error("❌ Analysis failed:", error.message);
    console.log("\n💡 This might be due to:");
    console.log("- Database connection issues");
    console.log("- Missing environment variables");
    console.log("- Network connectivity problems");
  }
}

// Run the test
if (require.main === module) {
  testAnalysisWithMissingKeys();
}

module.exports = { testAnalysisWithMissingKeys };
