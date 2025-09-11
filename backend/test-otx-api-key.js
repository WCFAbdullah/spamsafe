#!/usr/bin/env node

/**
 * Test OTX API key validity and basic connectivity
 */

// Load environment variables
require("dotenv").config();

const axios = require("axios");

async function testOTXAPIKey() {
  console.log("🧪 Testing OTX API key validity\n");
  
  const apiKey = process.env.OTX_API_KEY;
  
  if (!apiKey) {
    console.log("❌ OTX API key not found in environment variables");
    return;
  }
  
  console.log(`🔑 API Key: ${apiKey.substring(0, 10)}...`);
  console.log("=" .repeat(50));
  
  try {
    // Test with a simple, well-known domain
    const testDomain = "google.com";
    console.log(`🔍 Testing with domain: ${testDomain}`);
    
    // Test basic connectivity with a simple endpoint
    console.log("1. Testing basic connectivity...");
    const response = await axios.get(
      `https://otx.alienvault.com/api/v1/indicators/domain/${testDomain}/general`,
      {
        headers: {
          "X-OTX-API-KEY": apiKey,
          Accept: "application/json",
        },
        timeout: 15000, // Increased timeout
      }
    );
    
    console.log("✅ API connection successful!");
    console.log(`   - Status: ${response.status}`);
    console.log(`   - Response keys: ${Object.keys(response.data).join(", ")}`);
    
    if (response.data.pulse_info) {
      console.log(`   - Pulse count: ${response.data.pulse_info.count || 0}`);
    }
    
    if (response.data.base_indicator) {
      console.log(`   - Base indicator: ${response.data.base_indicator}`);
    }
    
    console.log("\n🎉 OTX API key is valid and working!");
    
  } catch (error) {
    console.error("❌ OTX API test failed:");
    console.error(`   Error: ${error.message}`);
    
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Status Text: ${error.response.statusText}`);
      
      if (error.response.status === 401) {
        console.error("   ❌ API key is invalid or expired");
      } else if (error.response.status === 403) {
        console.error("   ❌ API key doesn't have required permissions");
      } else if (error.response.status === 404) {
        console.error("   ❌ Endpoint not found - check API documentation");
      } else if (error.response.status === 429) {
        console.error("   ❌ Rate limit exceeded");
      }
      
      if (error.response.data) {
        console.error(`   Response: ${JSON.stringify(error.response.data)}`);
      }
    } else if (error.code === 'ECONNABORTED') {
      console.error("   ❌ Request timed out - check network connectivity");
    } else if (error.code === 'ENOTFOUND') {
      console.error("   ❌ Could not resolve host - check internet connection");
    }
  }
}

// Run test
if (require.main === module) {
  testOTXAPIKey();
} 