#!/usr/bin/env node

/**
 * Test API fixes
 */

// Load environment variables
require("dotenv").config();

const axios = require("axios");

async function testAPIFixes() {
  console.log("🧪 Testing API Fixes\n");

  const baseURL = "http://localhost:5003/api";

  try {
    // Test 1: Analysis history endpoint
    console.log("1. Testing /api/analysis/history...");
    const historyResponse = await axios.get(`${baseURL}/analysis/history`, {
      headers: {
        Authorization: `Bearer ${process.env.JWT_SECRET || "test-token"}`,
        "Content-Type": "application/json",
      },
      params: { page: 1, limit: 5 },
    });
    console.log("✅ Analysis history endpoint works");
    console.log(`   - Status: ${historyResponse.status}`);
    console.log(
      `   - Data: ${JSON.stringify(historyResponse.data).substring(0, 100)}...`
    );
  } catch (error) {
    console.log("❌ Analysis history endpoint failed:");
    console.log(`   - Status: ${error.response?.status || "No response"}`);
    console.log(`   - Error: ${error.message}`);
  }

  try {
    // Test 2: Analysis stats endpoint
    console.log("\n2. Testing /api/analysis/stats...");
    const statsResponse = await axios.get(`${baseURL}/analysis/stats`, {
      headers: {
        Authorization: `Bearer ${process.env.JWT_SECRET || "test-token"}`,
        "Content-Type": "application/json",
      },
      params: { period: 30 },
    });
    console.log("✅ Analysis stats endpoint works");
    console.log(`   - Status: ${statsResponse.status}`);
    console.log(
      `   - Data: ${JSON.stringify(statsResponse.data).substring(0, 100)}...`
    );
  } catch (error) {
    console.log("❌ Analysis stats endpoint failed:");
    console.log(`   - Status: ${error.response?.status || "No response"}`);
    console.log(`   - Error: ${error.message}`);
  }

  try {
    // Test 3: Analysis analytics endpoint
    console.log("\n3. Testing /api/analysis/analytics...");
    const analyticsResponse = await axios.get(`${baseURL}/analysis/analytics`, {
      headers: {
        Authorization: `Bearer ${process.env.JWT_SECRET || "test-token"}`,
        "Content-Type": "application/json",
      },
      params: { period: 30 },
    });
    console.log("✅ Analysis analytics endpoint works");
    console.log(`   - Status: ${analyticsResponse.status}`);
    console.log(
      `   - Data: ${JSON.stringify(analyticsResponse.data).substring(
        0,
        100
      )}...`
    );
  } catch (error) {
    console.log("❌ Analysis analytics endpoint failed:");
    console.log(`   - Status: ${error.response?.status || "No response"}`);
    console.log(`   - Error: ${error.message}`);
  }

  try {
    // Test 4: Reports endpoint (should not have memory issues)
    console.log("\n4. Testing /api/reports...");
    const reportsResponse = await axios.get(`${baseURL}/reports`, {
      headers: {
        Authorization: `Bearer ${process.env.JWT_SECRET || "test-token"}`,
        "Content-Type": "application/json",
      },
      params: { page: 1, limit: 5 },
    });
    console.log("✅ Reports endpoint works");
    console.log(`   - Status: ${reportsResponse.status}`);
    console.log(
      `   - Data: ${JSON.stringify(reportsResponse.data).substring(0, 100)}...`
    );
  } catch (error) {
    console.log("❌ Reports endpoint failed:");
    console.log(`   - Status: ${error.response?.status || "No response"}`);
    console.log(`   - Error: ${error.message}`);
  }

  console.log("\n🎉 API fixes test completed!");
}

// Run test
if (require.main === module) {
  testAPIFixes();
}
