require("dotenv").config();
const analysisService = require("./src/services/analysisService");

// Test with a known malicious domain
const testUrl = "http://malware.test.com";

async function testThreatData() {
  console.log("🔍 Testing threat intelligence data generation...");
  console.log(`📡 Analyzing: ${testUrl}`);

  try {
    const result = await analysisService.analyzeUrl(testUrl, 2); // Using admin user ID

    console.log("\n✅ Analysis completed successfully!");
    console.log("📊 Results summary:");
    console.log(`   - Status: ${result.status}`);
    console.log(`   - Threat Type: ${result.threat_type}`);
    console.log(`   - Severity: ${result.severity}`);
    console.log(`   - Confidence Score: ${result.confidence_score}%`);

    if (result.api_results?.otx) {
      console.log("\n🔍 OTX Data Available:");
      const otx = result.api_results.otx;

      if (otx.domain?.general) {
        console.log(`   - Domain: ${otx.domain.general.indicator}`);
        console.log(
          `   - Pulse Count: ${otx.domain.general.pulse_info?.count || 0}`
        );
        console.log(
          `   - Available Sections: ${otx.domain.general.sections?.join(", ")}`
        );
      }

      if (otx.domain?.malware?.data?.length > 0) {
        console.log(`   - Malware Samples: ${otx.domain.malware.data.length}`);
      }

      if (otx.domain?.passive_dns?.passive_dns?.length > 0) {
        console.log(
          `   - Passive DNS Records: ${otx.domain.passive_dns.passive_dns.length}`
        );
      }

      if (otx.domain?.url_list?.url_list?.length > 0) {
        console.log(
          `   - URL List: ${otx.domain.url_list.url_list.length} URLs`
        );
      }

      if (otx.domain?.whois?.data?.length > 0) {
        console.log(`   - WHOIS Records: ${otx.domain.whois.data.length}`);
      }
    }

    if (result.api_results?.virusTotal) {
      console.log("\n🛡️ VirusTotal Data:");
      if (result.api_results.virusTotal.skipped) {
        console.log("   - Skipped (API key not configured)");
      } else {
        console.log("   - Data available");
      }
    }

    if (result.api_results?.phishTank) {
      console.log("\n🎣 PhishTank Data:");
      if (result.api_results.phishTank.skipped) {
        console.log("   - Skipped (API key not configured)");
      } else {
        console.log("   - Data available");
      }
    }

    if (result.sandbox_output) {
      console.log("\n🧪 Sandbox Results:");
      console.log(`   - Status: ${result.sandbox_output.status}`);
      console.log(`   - Method: ${result.sandbox_output.method}`);
      if (result.sandbox_output.findings?.length > 0) {
        console.log(`   - Findings: ${result.sandbox_output.findings.length}`);
      }
    }

    console.log("\n📋 Full analysis data structure:");
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("❌ Analysis failed:", error.message);
    console.error(error.stack);
  }
}

// Run the test
testThreatData();
