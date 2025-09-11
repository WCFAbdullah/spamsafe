#!/usr/bin/env node

/**
 * Simple test to verify analysis service is working
 */

// Load environment variables
require("dotenv").config();

const analysisService = require("./src/services/analysisService");

async function simpleTest() {
  console.log("🧪 Simple Analysis Service Test\n");

  const testUrl = "http://testphish.link";

  try {
    console.log(`🔍 Testing URL: ${testUrl}`);
    console.log("=".repeat(50));

    const result = await analysisService.analyzeUrl(testUrl, 2); // Use admin user (ID: 2)

    console.log("\n✅ SUCCESS! Analysis completed");
    console.log("=".repeat(50));
    console.log(`Analysis ID: ${result.analysisId}`);
    console.log(`Report ID: ${result.reportId}`);
    console.log(`Threat Type: ${result.threatAssessment.threatType}`);
    console.log(`Severity: ${result.threatAssessment.severity}`);
    console.log(`Threat Score: ${result.threatAssessment.threatScore}/100`);

    console.log("\n🔍 Evidence:");
    result.threatAssessment.evidence.forEach((evidence, i) => {
      console.log(`  ${i + 1}. ${evidence}`);
    });
  } catch (error) {
    console.error("\n❌ FAILED! Analysis error:");
    console.error("=".repeat(50));
    console.error(error.message);
    console.error("\nStack trace:");
    console.error(error.stack);
  }
}

// Run test
if (require.main === module) {
  simpleTest();
}
