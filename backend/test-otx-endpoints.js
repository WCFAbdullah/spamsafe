#!/usr/bin/env node

/**
 * Test individual OTX endpoints to identify which ones work
 */

// Load environment variables
require("dotenv").config();

const axios = require("axios");

async function testOTXEndpoints() {
  console.log("🧪 Testing individual OTX endpoints\n");
  
  const apiKey = process.env.OTX_API_KEY;
  const testDomain = "malware.com";
  
  if (!apiKey) {
    console.log("❌ OTX API key not found");
    return;
  }
  
  console.log(`🔍 Testing domain: ${testDomain}`);
  console.log("=" .repeat(50));
  
  const endpoints = [
    { name: "general", path: `/api/v1/indicators/domain/${testDomain}/general` },
    { name: "reputation", path: `/api/v1/indicators/domain/${testDomain}/reputation` },
    { name: "malware", path: `/api/v1/indicators/domain/${testDomain}/malware` },
    { name: "passive_dns", path: `/api/v1/indicators/domain/${testDomain}/passive_dns` },
    { name: "pulses", path: `/api/v1/indicators/domain/${testDomain}/pulses` },
    { name: "url_list", path: `/api/v1/indicators/domain/${testDomain}/url_list` },
    { name: "http_requests", path: `/api/v1/indicators/domain/${testDomain}/http_requests` },
    { name: "whois", path: `/api/v1/indicators/domain/${testDomain}/whois` },
  ];
  
  for (const endpoint of endpoints) {
    try {
      console.log(`Testing ${endpoint.name} endpoint...`);
      const response = await axios.get(
        `https://otx.alienvault.com${endpoint.path}`,
        {
          headers: {
            "X-OTX-API-KEY": apiKey,
            Accept: "application/json",
          },
          timeout: 10000,
        }
      );
      console.log(`✅ ${endpoint.name}: ${response.status} - ${Object.keys(response.data).length} keys`);
    } catch (error) {
      if (error.response) {
        console.log(`❌ ${endpoint.name}: ${error.response.status} - ${error.response.data.detail || error.message}`);
      } else {
        console.log(`❌ ${endpoint.name}: ${error.message}`);
      }
    }
  }
  
  console.log("\n" + "=" .repeat(50));
  console.log("Endpoint testing completed!");
}

// Run test
if (require.main === module) {
  testOTXEndpoints();
} 