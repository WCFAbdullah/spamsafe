#!/usr/bin/env node

/**
 * Test with a real malicious domain to see OTX analysis in action
 */

// Load environment variables
require("dotenv").config();

const analysisService = require("./src/services/analysisService");

async function testRealMaliciousDomain() {
  console.log("🧪 Testing with real malicious domain\n");
  
  // Using a known malicious domain for testing
  const testUrl = "http://malware.com";
  
  console.log(`🔍 Testing URL: ${testUrl}`);
  console.log("=" .repeat(50));
  
  try {
    const result = await analysisService.analyzeUrl(testUrl, 2);
    
    console.log("\n✅ Analysis completed successfully!");
    console.log("=" .repeat(50));
    console.log(`Analysis ID: ${result.analysisId}`);
    console.log(`Report ID: ${result.reportId}`);
    console.log(`Threat Type: ${result.threatAssessment.threatType}`);
    console.log(`Severity: ${result.threatAssessment.severity}`);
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
    
    console.log("\n📊 OTX Analysis Details:");
    console.log("=======================");
    const otxResults = result.results.api.otx;
    if (otxResults && !otxResults.error) {
      console.log("✅ OTX Analysis completed successfully");
      
      if (otxResults.domain) {
        if (otxResults.domain.reputation) {
          console.log(`   - Domain reputation: ${otxResults.domain.reputation}`);
        }
        if (otxResults.domain.malware && otxResults.domain.malware.data) {
          console.log(`   - Malware samples: ${otxResults.domain.malware.data.length}`);
        }
        if (otxResults.domain.pulses && otxResults.domain.pulses.data) {
          console.log(`   - Threat pulses: ${otxResults.domain.pulses.data.length}`);
        }
        if (otxResults.domain.passive_dns && otxResults.domain.passive_dns.data) {
          console.log(`   - Passive DNS records: ${otxResults.domain.passive_dns.data.length}`);
        }
      }
      
      if (otxResults.url && otxResults.url.pulse_info) {
        console.log(`   - URL threat pulses: ${otxResults.url.pulse_info.count || 0}`);
      }
    } else {
      console.log("❌ OTX Analysis failed or was skipped");
      if (otxResults && otxResults.error) {
        console.log(`   - Error: ${otxResults.error}`);
      }
    }
    
  } catch (error) {
    console.error("\n❌ Analysis failed:");
    console.error("=" .repeat(50));
    console.error(error.message);
  }
}

// Run test
if (require.main === module) {
  testRealMaliciousDomain();
} 