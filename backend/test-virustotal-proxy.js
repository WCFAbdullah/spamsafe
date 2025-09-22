require("dotenv").config();
const analysisService = require("./src/services/analysisService");

async function testVirusTotalProxy() {
  console.log("🧪 Testing VirusTotal API with proxy configuration...");
  console.log("=".repeat(60));

  // Check environment variables
  console.log("📋 Environment Configuration:");
  console.log(
    `   VIRUSTOTAL_API_KEY: ${
      process.env.VIRUSTOTAL_API_KEY ? "✅ Set" : "❌ Not set"
    }`
  );
  console.log(
    `   VIRUSTOTAL_PROXY_HOST: ${
      process.env.VIRUSTOTAL_PROXY_HOST || "❌ Not set"
    }`
  );
  console.log(
    `   VIRUSTOTAL_PROXY_PORT: ${
      process.env.VIRUSTOTAL_PROXY_PORT || "❌ Not set"
    }`
  );
  console.log(
    `   VIRUSTOTAL_PROXY_USERNAME: ${
      process.env.VIRUSTOTAL_PROXY_USERNAME ? "✅ Set" : "❌ Not set"
    }`
  );
  console.log(
    `   VIRUSTOTAL_PROXY_PASSWORD: ${
      process.env.VIRUSTOTAL_PROXY_PASSWORD ? "✅ Set" : "❌ Not set"
    }`
  );
  console.log(
    `   VIRUSTOTAL_PROXY_PROTOCOL: ${
      process.env.VIRUSTOTAL_PROXY_PROTOCOL || "http (default)"
    }`
  );
  console.log("");

  // Test URLs
  const testUrls = [
    "https://example.com",
    "https://google.com",
    "https://github.com",
  ];

  for (const url of testUrls) {
    console.log(`🔍 Testing URL: ${url}`);
    console.log("-".repeat(40));

    try {
      const startTime = Date.now();
      const result = await analysisService.checkVirusTotal(url);
      const endTime = Date.now();
      const duration = endTime - startTime;

      console.log(`⏱️  Response time: ${duration}ms`);

      if (result.error) {
        console.log(`❌ Error: ${result.error}`);
        if (result.proxyUsed) {
          console.log(`   Proxy used: Yes`);
        }
        if (result.errorCode) {
          console.log(`   Error code: ${result.errorCode}`);
        }
        if (result.httpStatus) {
          console.log(`   HTTP status: ${result.httpStatus}`);
        }
      } else {
        console.log(`✅ Success!`);
        console.log(`   Response: ${JSON.stringify(result, null, 2)}`);
      }
    } catch (error) {
      console.log(`💥 Exception: ${error.message}`);
    }

    console.log("");
  }

  console.log("🏁 Test completed!");
}

// Run the test
testVirusTotalProxy().catch(console.error);
