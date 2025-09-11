#!/usr/bin/env node

/**
 * Test with a known malicious domain to verify OTX API
 */

// Load environment variables
require("dotenv").config();

const axios = require("axios");

async function testOTXWithMaliciousDomain() {
  console.log("🧪 Testing OTX API with known malicious domain\n");
  
  const testDomain = "malware.com"; // Known malicious domain
  const apiKey = process.env.OTX_API_KEY;
  
  if (!apiKey) {
    console.log("❌ OTX API key not found in environment variables");
    return;
  }
  
  console.log(`🔍 Testing domain: ${testDomain}`);
  console.log(`🔑 API Key: ${apiKey.substring(0, 10)}...`);
  console.log("=" .repeat(50));
  
  try {
    // Test basic domain general endpoint
    console.log("1. Testing domain general endpoint...");
    const generalResponse = await axios.get(
      `https://otx.alienvault.com/api/v1/indicators/domain/${testDomain}/general`,
      {
        headers: {
          "X-OTX-API-KEY": apiKey,
          Accept: "application/json",
        },
        timeout: 10000,
      }
    );
    console.log("✅ Domain general endpoint works");
    console.log(`   - Response status: ${generalResponse.status}`);
    console.log(`   - Data keys: ${Object.keys(generalResponse.data).join(", ")}`);
    
    // Test domain reputation endpoint
    console.log("\n2. Testing domain reputation endpoint...");
    const reputationResponse = await axios.get(
      `https://otx.alienvault.com/api/v1/indicators/domain/${testDomain}/reputation`,
      {
        headers: {
          "X-OTX-API-KEY": apiKey,
          Accept: "application/json",
        },
        timeout: 10000,
      }
    );
    console.log("✅ Domain reputation endpoint works");
    console.log(`   - Response status: ${reputationResponse.status}`);
    console.log(`   - Reputation data: ${JSON.stringify(reputationResponse.data)}`);
    
    // Test domain malware endpoint
    console.log("\n3. Testing domain malware endpoint...");
    const malwareResponse = await axios.get(
      `https://otx.alienvault.com/api/v1/indicators/domain/${testDomain}/malware`,
      {
        headers: {
          "X-OTX-API-KEY": apiKey,
          Accept: "application/json",
        },
        timeout: 10000,
      }
    );
    console.log("✅ Domain malware endpoint works");
    console.log(`   - Response status: ${malwareResponse.status}`);
    console.log(`   - Malware count: ${malwareResponse.data.data ? malwareResponse.data.data.length : 0}`);
    
    // Test domain pulses endpoint
    console.log("\n4. Testing domain pulses endpoint...");
    const pulsesResponse = await axios.get(
      `https://otx.alienvault.com/api/v1/indicators/domain/${testDomain}/pulses`,
      {
        headers: {
          "X-OTX-API-KEY": apiKey,
          Accept: "application/json",
        },
        timeout: 10000,
      }
    );
    console.log("✅ Domain pulses endpoint works");
    console.log(`   - Response status: ${pulsesResponse.status}`);
    console.log(`   - Pulses count: ${pulsesResponse.data.data ? pulsesResponse.data.data.length : 0}`);
    
    // Test domain passive_dns endpoint
    console.log("\n5. Testing domain passive_dns endpoint...");
    const passiveDnsResponse = await axios.get(
      `https://otx.alienvault.com/api/v1/indicators/domain/${testDomain}/passive_dns`,
      {
        headers: {
          "X-OTX-API-KEY": apiKey,
          Accept: "application/json",
        },
        timeout: 10000,
      }
    );
    console.log("✅ Domain passive_dns endpoint works");
    console.log(`   - Response status: ${passiveDnsResponse.status}`);
    console.log(`   - Passive DNS count: ${passiveDnsResponse.data.data ? passiveDnsResponse.data.data.length : 0}`);
    
    console.log("\n🎉 All OTX endpoints are working correctly!");
    
  } catch (error) {
    console.error("❌ OTX API test failed:");
    console.error(`   Error: ${error.message}`);
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Data: ${JSON.stringify(error.response.data)}`);
    }
  }
}

// Run test
if (require.main === module) {
  testOTXWithMaliciousDomain();
} 