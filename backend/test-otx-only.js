#!/usr/bin/env node

/**
 * Test script to demonstrate SpamSafe Analyzer with only OTX API key
 * This shows how the system works without sandbox tools and other API keys
 */

// Load environment variables
require("dotenv").config();

const analysisService = require("./src/services/analysisService");

async function testOTXOnlyAnalysis() {
  console.log("🧪 Testing SpamSafe Analyzer with OTX API only\n");

  // Test URL (replace with a real suspicious URL for testing)
  const testUrl = "http://testphish.link";

  console.log(`🔍 Testing URL: ${testUrl}\n`);

  try {
    console.log("📋 Starting analysis...\n");

    // Run analysis
    const result = await analysisService.analyzeUrl(testUrl, 1);

    console.log("\n✅ Analysis completed successfully!\n");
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

        // Domain information
        if (apiResults.otx.domain) {
          if (
            apiResults.otx.domain.general &&
            apiResults.otx.domain.general.pulse_info
          ) {
            console.log(
              `   - Threat pulses: ${
                apiResults.otx.domain.general.pulse_info.count || 0
              }`
            );
          }
          if (
            apiResults.otx.domain.malware &&
            apiResults.otx.domain.malware.data
          ) {
            console.log(
              `   - Malware samples: ${apiResults.otx.domain.malware.data.length}`
            );
          }
          if (
            apiResults.otx.domain.passive_dns &&
            apiResults.otx.domain.passive_dns.data
          ) {
            console.log(
              `   - Passive DNS records: ${apiResults.otx.domain.passive_dns.data.length}`
            );
          }
          if (
            apiResults.otx.domain.url_list &&
            apiResults.otx.domain.url_list.data
          ) {
            console.log(
              `   - Associated URLs: ${apiResults.otx.domain.url_list.data.length}`
            );
          }
          if (apiResults.otx.domain.whois) {
            console.log(`   - WHOIS data: Available`);
          }
        }

        // URL information
        if (apiResults.otx.url && apiResults.otx.url.pulse_info) {
          console.log(
            `   - URL threat pulses: ${
              apiResults.otx.url.pulse_info.count || 0
            }`
          );
        }
      }
    }

    console.log("\n🎯 Sandbox Analysis:");
    console.log("===================");
    const sandboxResults = result.results.sandbox;
    if (sandboxResults && sandboxResults.method) {
      console.log(`Method: ${sandboxResults.method}`);
      console.log(`Status: ${sandboxResults.status}`);
      if (sandboxResults.skipped) {
        console.log("Note: Sandbox analysis was skipped (no tools available)");
      } else if (
        sandboxResults.findings &&
        sandboxResults.findings.length > 0
      ) {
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
      "The analysis completed successfully using only OTX AlienVault API!"
    );
    console.log(
      "The system gracefully handled missing sandbox tools and other API keys."
    );
    console.log("To get more comprehensive results, consider:");
    console.log("- Installing Cuckoo or Firejail for sandbox analysis");
    console.log("- Adding VirusTotal and PhishTank API keys");
    console.log(
      "- The system will automatically use whatever tools are available"
    );
  } catch (error) {
    console.error("❌ Analysis failed:", error.message);
    console.log("\n💡 This might be due to:");
    console.log("- Database connection issues");
    console.log("- Missing OTX_API_KEY environment variable");
    console.log("- Network connectivity problems");
    console.log("- Invalid URL format");
  }
}

// Run the test
if (require.main === module) {
  testOTXOnlyAnalysis();
}

module.exports = { testOTXOnlyAnalysis };
