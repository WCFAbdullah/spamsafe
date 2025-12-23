const { Analysis, Report } = require("../models");
const crypto = require("crypto");
const fs = require("fs-extra");
const path = require("path");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const axios = require("axios");
const { spawn } = require("child_process");

class AnalysisService {
  constructor() {
    this.virusTotalApiKey = process.env.VIRUSTOTAL_API_KEY;
    this.otxApiKey = process.env.OTX_API_KEY;
    this.cuckooHost = process.env.CUCKOO_HOST || "http://localhost:8090";

    // VirusTotal will use direct connection (no proxy)
    console.log(`🌐 VirusTotal configured for direct connection`);
  }

  // Main analysis method
  async analyzeUrl(url, userId = null) {
    try {
      console.log(`🔍 Starting analysis for URL: ${url}`);
      console.log(`👤 User ID: ${userId || "anonymous"}`);

      // Create analysis record
      console.log(`📝 Creating analysis record...`);
      const analysisId = await this.createAnalysisRecord(url, userId);
      console.log(`📝 Analysis record created with ID: ${analysisId}`);

      // Run parallel analysis
      console.log(`🔄 Starting parallel analysis (sandbox + API)...`);
      const [sandboxResults, apiResults] = await Promise.allSettled([
        this.runSandboxAnalysis(url),
        this.runApiAnalysis(url),
      ]);
      console.log(`✅ Parallel analysis completed`);

      // Combine results
      const combinedResults = this.combineResults(
        sandboxResults.status === "fulfilled" ? sandboxResults.value : null,
        apiResults.status === "fulfilled" ? apiResults.value : null
      );

      // Generate threat assessment
      console.log(`🔍 Assessing threats...`);
      const threatAssessment = this.assessThreats(combinedResults);
      console.log(
        `🎯 Threat assessment completed: ${threatAssessment.threatType} - ${threatAssessment.severity}`
      );

      // Update analysis record
      console.log(`💾 Updating analysis record...`);
      await this.updateAnalysisRecord(
        analysisId,
        threatAssessment,
        combinedResults
      );
      console.log(`💾 Analysis record updated`);

      // Generate report
      console.log(`📄 Generating report...`);
      const reportId = await this.generateReport(
        analysisId,
        combinedResults,
        threatAssessment
      );
      console.log(`📄 Report generated with ID: ${reportId}`);

      // Log analysis summary
      console.log(`✅ Analysis completed for URL: ${url}`);
      console.log(`📊 Analysis Summary:`);
      console.log(
        `   - Sandbox: ${combinedResults.sandbox?.method || "none"} (${
          combinedResults.sandbox?.status || "unknown"
        })`
      );
      console.log(
        `   - APIs: ${
          Object.keys(combinedResults.api || {}).filter(
            (k) => combinedResults.api[k] && !combinedResults.api[k].error
          ).length
        } successful`
      );
      console.log(
        `   - Threat Level: ${threatAssessment.severity} (${threatAssessment.threatScore}/100)`
      );

      return {
        analysisId,
        reportId,
        threatAssessment,
        results: combinedResults,
      };
    } catch (error) {
      console.error("❌ Analysis error:", error);
      throw new Error(`Analysis failed: ${error.message}`);
    }
  }

  // Create analysis record in database
  async createAnalysisRecord(url, userId) {
    const analysis = await Analysis.create({
      user_id: userId,
      url,
      status: "Processing",
    });
    return analysis.id;
  }

  // Update analysis record with results
  async updateAnalysisRecord(analysisId, threatAssessment, results) {
    await Analysis.update(
      {
        status: "Completed",
        threat_type: threatAssessment.threatType,
        severity: threatAssessment.severity,
        confidence_score: threatAssessment.confidenceScore,
        sandbox_output: results.sandbox,
        api_results: results.api,
      },
      {
        where: { id: analysisId },
      }
    );
  }

  // Run sandbox analysis using Cuckoo or Firejail
  async runSandboxAnalysis(url) {
    try {
      console.log(`🔬 Running sandbox analysis for: ${url}`);

      // Check if any sandbox tools are available
      const availableSandboxes = [];

      // Try Cuckoo first
      try {
        const sandboxResults = await this.runCuckooAnalysis(url);
        if (sandboxResults) {
          availableSandboxes.push("Cuckoo");
          return sandboxResults;
        }
      } catch (error) {
        console.log("⚠️ Cuckoo sandbox not available - skipping");
      }

      // Try Firejail as fallback
      try {
        const sandboxResults = await this.runFirejailAnalysis(url);
        if (sandboxResults) {
          availableSandboxes.push("Firejail");
          return sandboxResults;
        }
      } catch (error) {
        if (error.code === "ENOENT") {
          console.log("⚠️ Firejail not installed - skipping");
        } else {
          console.log("⚠️ Firejail sandbox not available - skipping");
        }
      }

      // No sandbox tools available
      console.log(
        "⚠️ No sandbox tools available - continuing with API analysis only"
      );
      return {
        method: "none",
        status: "skipped",
        error: "No sandbox tools available",
        findings: [],
        skipped: true,
      };
    } catch (error) {
      console.error("❌ Sandbox analysis error:", error);
      return {
        method: "none",
        status: "failed",
        error: error.message,
        findings: [],
      };
    }
  }

  // Run Cuckoo Sandbox analysis
  async runCuckooAnalysis(url) {
    try {
      // Check if Cuckoo is available
      const cuckooResponse = await axios.get(`${this.cuckooHost}/api/status`, {
        timeout: 5000,
      });

      if (cuckooResponse.status !== 200) {
        return null;
      }

      // Submit URL to Cuckoo
      const submitResponse = await axios.post(
        `${this.cuckooHost}/api/tasks/create/url`,
        {
          url: url,
          timeout: 300,
        }
      );

      const taskId = submitResponse.data.task_id;

      // Wait for analysis to complete
      let status = "pending";
      let attempts = 0;
      const maxAttempts = 60; // 5 minutes

      while (status === "pending" && attempts < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 5000)); // Wait 5 seconds

        const statusResponse = await axios.get(
          `${this.cuckooHost}/api/tasks/view/${taskId}`
        );
        status = statusResponse.data.task.status;
        attempts++;
      }

      if (status === "completed") {
        const reportResponse = await axios.get(
          `${this.cuckooHost}/api/tasks/report/${taskId}`
        );
        return this.parseCuckooReport(reportResponse.data);
      }

      return null;
    } catch (error) {
      if (error.code === "ECONNREFUSED") {
        console.log("⚠️ Cuckoo sandbox not running on localhost:8090");
      } else {
        console.error("❌ Cuckoo analysis error:", error.message);
      }
      return null;
    }
  }

  // Run Firejail analysis (lightweight alternative)
  async runFirejailAnalysis(url) {
    try {
      console.log(`🛡️ Running Firejail analysis for: ${url}`);

      // Use Puppeteer in Firejail for safe browsing
      const puppeteerScript = `
        const puppeteer = require('puppeteer');
        
        (async () => {
          const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
          });
          
          const page = await browser.newPage();
          
          // Set up monitoring
          const findings = [];
          
          page.on('console', msg => {
            if (msg.type() === 'error') {
              findings.push({ type: 'console_error', message: msg.text() });
            }
          });
          
          page.on('pageerror', error => {
            findings.push({ type: 'page_error', message: error.message });
          });
          
          page.on('request', request => {
            if (request.url().includes('suspicious') || request.url().includes('malware')) {
              findings.push({ type: 'suspicious_request', url: request.url() });
            }
          });
          
          try {
            await page.goto('${url}', { 
              waitUntil: 'networkidle2',
              timeout: 30000 
            });
            
            // Check for phishing indicators
            const phishingIndicators = await page.evaluate(() => {
              const indicators = [];
              
              // Check for login forms
              const loginForms = document.querySelectorAll('input[type="password"], input[name*="pass"], input[name*="login"]');
              if (loginForms.length > 0) {
                indicators.push({ type: 'login_form_detected', count: loginForms.length });
              }
              
              // Check for suspicious domain names
              const currentDomain = window.location.hostname;
              if (currentDomain.includes('suspicious') || currentDomain.includes('phish')) {
                indicators.push({ type: 'suspicious_domain', domain: currentDomain });
              }
              
              // Check for external redirects
              const links = Array.from(document.querySelectorAll('a[href]'));
              const externalLinks = links.filter(link => {
                const href = link.href;
                return href.startsWith('http') && !href.includes(window.location.hostname);
              });
              
              if (externalLinks.length > 0) {
                indicators.push({ type: 'external_links', count: externalLinks.length });
              }
              
              return indicators;
            });
            
            findings.push(...phishingIndicators);
            
          } catch (error) {
            findings.push({ type: 'navigation_error', message: error.message });
          }
          
          await browser.close();
          
          console.log(JSON.stringify({ findings }));
        })();
      `;

      // Run Puppeteer script in Firejail
      const firejailProcess = spawn("firejail", [
        "--net=none",
        "--private",
        "--noexec=/tmp",
        "node",
        "-e",
        puppeteerScript,
      ]);

      return new Promise((resolve, reject) => {
        let output = "";
        let errorOutput = "";

        firejailProcess.stdout.on("data", (data) => {
          output += data.toString();
        });

        firejailProcess.stderr.on("data", (data) => {
          errorOutput += data.toString();
        });

        firejailProcess.on("error", (error) => {
          // Handle spawn errors (like ENOENT)
          if (error.code === "ENOENT") {
            resolve({
              method: "firejail",
              status: "failed",
              error: "Firejail not installed",
              findings: [],
            });
          } else {
            resolve({
              method: "firejail",
              status: "failed",
              error: error.message,
              findings: [],
            });
          }
        });

        firejailProcess.on("close", (code) => {
          if (code === 0) {
            try {
              const results = JSON.parse(output);
              resolve({
                method: "firejail",
                status: "completed",
                findings: results.findings || [],
              });
            } catch (error) {
              resolve({
                method: "firejail",
                status: "completed",
                findings: [],
              });
            }
          } else {
            resolve({
              method: "firejail",
              status: "failed",
              error: errorOutput,
              findings: [],
            });
          }
        });

        // Timeout after 2 minutes
        setTimeout(() => {
          firejailProcess.kill();
          resolve({
            method: "firejail",
            status: "timeout",
            findings: [],
          });
        }, 120000);
      });
    } catch (error) {
      if (error.code === "ENOENT") {
        console.log("⚠️ Firejail not installed - skipping Firejail analysis");
      } else {
        console.error("❌ Firejail analysis error:", error.message);
      }
      return {
        method: "firejail",
        status: "failed",
        error: error.message,
        findings: [],
      };
    }
  }

  // Parse Cuckoo report
  parseCuckooReport(report) {
    const findings = [];

    // Extract network activity
    if (report.network && report.network.http) {
      findings.push({
        type: "network_activity",
        http_requests: report.network.http.length,
        domains: report.network.domains || [],
      });
    }

    // Extract file activity
    if (report.target && report.target.file) {
      findings.push({
        type: "file_activity",
        files: report.target.file,
      });
    }

    // Extract behavioral analysis
    if (report.behavior && report.behavior.processes) {
      findings.push({
        type: "behavioral_analysis",
        processes: report.behavior.processes,
      });
    }

    return {
      method: "cuckoo",
      status: "completed",
      findings,
    };
  }

  // Run API-based analysis
  async runApiAnalysis(url) {
    try {
      console.log(`🌐 Running API analysis for: ${url}`);

      // Log available services
      const availableServices = [];
      if (this.virusTotalApiKey) availableServices.push("VirusTotal");
      if (this.otxApiKey) availableServices.push("OTX AlienVault");

      console.log(
        `✅ Available API services: ${availableServices.join(", ") || "None"}`
      );

      const [virusTotalResult, otxResult] = await Promise.allSettled([
        this.checkVirusTotal(url),
        this.checkOTX(url),
      ]);

      // Log results summary
      const results = {
        virusTotal:
          virusTotalResult.status === "fulfilled"
            ? virusTotalResult.value
            : null,
        otx: otxResult.status === "fulfilled" ? otxResult.value : null,
      };

      // Count successful vs failed services
      const successful = Object.values(results).filter(
        (r) => r && !r.error
      ).length;
      const skipped = Object.values(results).filter(
        (r) => r && r.skipped
      ).length;
      const failed = Object.values(results).filter(
        (r) => r && r.error && !r.skipped
      ).length;

      console.log(
        `📊 API Analysis Summary: ${successful} successful, ${skipped} skipped, ${failed} failed`
      );

      return results;
    } catch (error) {
      console.error("❌ API analysis error:", error);
      return {
        virusTotal: null,
        otx: null,
        error: error.message,
      };
    }
  }

  // Check URL with VirusTotal
  async checkVirusTotal(url) {
    if (!this.virusTotalApiKey) {
      console.log(
        "⚠️ VirusTotal API key not configured - skipping VirusTotal analysis"
      );
      return {
        error: "VirusTotal API key not configured",
        skipped: true,
        status: "skipped",
      };
    }

    const maxRetries = 2;
    let lastError = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🌐 VirusTotal API attempt ${attempt}/${maxRetries + 1}`);

        // Prepare axios config for direct connection
        const axiosConfig = {
          params: {
            apikey: this.virusTotalApiKey,
            resource: url,
          },
          timeout: 15000,
        };

        const response = await axios.get(
          `https://www.virustotal.com/vtapi/v2/url/report`,
          axiosConfig
        );

        console.log(`✅ VirusTotal API call successful via direct connection`);
        return { ...response.data, status: "completed" };
      } catch (error) {
        lastError = error;
        console.error(
          `❌ VirusTotal API error (attempt ${attempt}):`,
          error.message
        );

        // Provide more detailed error information for debugging
        if (error.code === "ECONNREFUSED") {
          console.error("   Connection refused - check proxy configuration");
        } else if (error.code === "ETIMEDOUT") {
          console.error(
            "   Connection timeout - proxy might be slow or unreachable"
          );
        } else if (error.response) {
          console.error(`   HTTP Status: ${error.response.status}`);
          if (error.response.status === 403) {
            console.error("   API key might be invalid or rate limited");
          } else if (error.response.status === 407) {
            console.error("   Proxy authentication failed");
          }
        }

        // If this is not the last attempt, wait before retrying
        if (attempt < maxRetries + 1) {
          const waitTime = attempt * 2000; // 2s, 4s
          console.log(`⏳ Waiting ${waitTime}ms before retry...`);
          await new Promise((resolve) => setTimeout(resolve, waitTime));
        }
      }
    }

    // All attempts failed
    return {
      error: lastError.message,
      skipped: true,
      status: "failed",
      errorCode: lastError.code,
      httpStatus: lastError.response?.status,
      attempts: maxRetries + 1,
    };
  }

  // Check URL with OTX AlienVault
  async checkOTX(url) {
    if (!this.otxApiKey) {
      console.log("⚠️ OTX API key not configured - skipping OTX analysis");
      return {
        error: "OTX API key not configured",
        skipped: true,
        status: "skipped",
      };
    }

    try {
      // Extract domain from URL for OTX analysis
      const urlObj = new URL(url);
      const domain = urlObj.hostname;

      console.log(`🔍 OTX: Analyzing domain: ${domain} and URL: ${url}`);

      // 1. Get domain general information
      const domainGeneralResponse = await axios.get(
        `https://otx.alienvault.com/api/v1/indicators/domain/${domain}/general`,
        {
          headers: {
            "X-OTX-API-KEY": this.otxApiKey,
            Accept: "application/json",
          },
          timeout: 10000,
        }
      );

      // 2. Get domain malware information
      const domainMalwareResponse = await axios.get(
        `https://otx.alienvault.com/api/v1/indicators/domain/${domain}/malware`,
        {
          headers: {
            "X-OTX-API-KEY": this.otxApiKey,
            Accept: "application/json",
          },
          timeout: 10000,
        }
      );

      // 3. Get domain passive DNS
      const domainPassiveDnsResponse = await axios.get(
        `https://otx.alienvault.com/api/v1/indicators/domain/${domain}/passive_dns`,
        {
          headers: {
            "X-OTX-API-KEY": this.otxApiKey,
            Accept: "application/json",
          },
          timeout: 10000,
        }
      );

      // 4. Get domain URL list
      const domainUrlListResponse = await axios.get(
        `https://otx.alienvault.com/api/v1/indicators/domain/${domain}/url_list`,
        {
          headers: {
            "X-OTX-API-KEY": this.otxApiKey,
            Accept: "application/json",
          },
          timeout: 10000,
        }
      );

      // 5. Get domain WHOIS information
      const domainWhoisResponse = await axios.get(
        `https://otx.alienvault.com/api/v1/indicators/domain/${domain}/whois`,
        {
          headers: {
            "X-OTX-API-KEY": this.otxApiKey,
            Accept: "application/json",
          },
          timeout: 10000,
        }
      );

      // 6. Get URL general information (if URL is different from domain)
      let urlGeneralResponse = null;
      if (url !== `http://${domain}` && url !== `https://${domain}`) {
        try {
          urlGeneralResponse = await axios.get(
            `https://otx.alienvault.com/api/v1/indicators/url/${encodeURIComponent(
              url
            )}/general`,
            {
              headers: {
                "X-OTX-API-KEY": this.otxApiKey,
                Accept: "application/json",
              },
              timeout: 10000,
            }
          );
        } catch (urlError) {
          console.log(
            `⚠️ OTX: URL-specific analysis failed: ${urlError.message}`
          );
        }
      }

      console.log(`✅ OTX: Analysis completed for domain: ${domain}`);

      return {
        domain: {
          general: domainGeneralResponse.data,
          malware: domainMalwareResponse.data,
          passive_dns: domainPassiveDnsResponse.data,
          url_list: domainUrlListResponse.data,
          whois: domainWhoisResponse.data,
        },
        url: urlGeneralResponse ? urlGeneralResponse.data : null,
        timestamp: new Date().toISOString(),
        status: "completed",
      };
    } catch (error) {
      console.error("❌ OTX API error:", error.message);
      if (error.response) {
        console.error(`   Status: ${error.response.status}`);
        console.error(`   Data: ${JSON.stringify(error.response.data)}`);
      }
      return { error: error.message, skipped: true, status: "failed" };
    }
  }

  // Combine sandbox and API results
  combineResults(sandboxResults, apiResults) {
    return {
      sandbox: sandboxResults || { status: "failed", findings: [] },
      api: apiResults || { virusTotal: null },
      timestamp: new Date().toISOString(),
    };
  }

  // Assess threats based on combined results
  assessThreats(results) {
    let threatScore = 0;
    let threatTypes = [];
    let evidence = [];

    // Analyze sandbox results
    if (results.sandbox && results.sandbox.findings) {
      results.sandbox.findings.forEach((finding) => {
        switch (finding.type) {
          case "login_form_detected":
            threatScore += 20;
            threatTypes.push("phishing");
            evidence.push("Login form detected on suspicious domain");
            break;
          case "suspicious_domain":
            threatScore += 30;
            threatTypes.push("phishing");
            evidence.push(`Suspicious domain: ${finding.domain}`);
            break;
          case "external_links":
            threatScore += 10;
            evidence.push(`${finding.count} external links detected`);
            break;
          case "suspicious_request":
            threatScore += 25;
            threatTypes.push("malware");
            evidence.push(`Suspicious request: ${finding.url}`);
            break;
        }
      });
    } else if (results.sandbox && results.sandbox.skipped) {
      evidence.push("Sandbox analysis: Skipped (no sandbox tools available)");
    }

    // Analyze API results
    if (results.api) {
      // VirusTotal analysis
      if (
        results.api.virusTotal &&
        !results.api.virusTotal.error &&
        results.api.virusTotal.positives
      ) {
        const positiveCount = results.api.virusTotal.positives;
        const totalCount = results.api.virusTotal.total;
        const ratio = positiveCount / totalCount;

        if (ratio > 0.1) {
          threatScore += Math.round(ratio * 50);
          threatTypes.push("malware");
          evidence.push(
            `VirusTotal: ${positiveCount}/${totalCount} engines detected threats`
          );
        }
      } else if (results.api.virusTotal && results.api.virusTotal.skipped) {
        evidence.push("VirusTotal: Analysis skipped (API key not configured)");
      }

      // OTX AlienVault analysis
      if (results.api.otx && !results.api.otx.error) {
        // Check for malware indicators
        if (
          results.api.otx.domain &&
          results.api.otx.domain.malware &&
          results.api.otx.domain.malware.data
        ) {
          const malwareCount = results.api.otx.domain.malware.data.length;
          if (malwareCount > 0) {
            threatScore += malwareCount * 20;
            threatTypes.push("malware");
            evidence.push(
              `OTX: ${malwareCount} malware samples associated with domain`
            );
          }
        }

        // Check for threat intelligence in general data
        if (
          results.api.otx.domain &&
          results.api.otx.domain.general &&
          results.api.otx.domain.general.pulse_info
        ) {
          const pulseCount = results.api.otx.domain.general.pulse_info.count;
          if (pulseCount > 0) {
            threatScore += pulseCount * 15;
            threatTypes.push("malware");
            evidence.push(
              `OTX: Domain found in ${pulseCount} threat intelligence pulses`
            );
          }
        }

        // Check URL list for suspicious URLs
        if (
          results.api.otx.domain &&
          results.api.otx.domain.url_list &&
          results.api.otx.domain.url_list.data
        ) {
          const urlCount = results.api.otx.domain.url_list.data.length;
          if (urlCount > 50) {
            threatScore += 5;
            evidence.push(`OTX: Domain has many associated URLs (${urlCount})`);
          }
        }

        // Check URL-specific indicators
        if (results.api.otx.url && results.api.otx.url.pulse_info) {
          const urlPulseCount = results.api.otx.url.pulse_info.count;
          if (urlPulseCount > 0) {
            threatScore += urlPulseCount * 10;
            threatTypes.push("malware");
            evidence.push(
              `OTX: URL found in ${urlPulseCount} threat intelligence pulses`
            );
          }
        }

        // Check passive DNS for suspicious patterns
        if (
          results.api.otx.domain &&
          results.api.otx.domain.passive_dns &&
          results.api.otx.domain.passive_dns.data
        ) {
          const passiveDnsCount =
            results.api.otx.domain.passive_dns.data.length;
          if (passiveDnsCount > 100) {
            threatScore += 10;
            evidence.push(
              `OTX: Domain has high passive DNS activity (${passiveDnsCount} records)`
            );
          }
        }
      } else if (results.api.otx && results.api.otx.skipped) {
        evidence.push(
          "OTX AlienVault: Analysis skipped (API key not configured)"
        );
      }
    }

    // Determine severity
    let severity = "Low";
    if (threatScore >= 70) severity = "High";
    else if (threatScore >= 40) severity = "Medium";

    // Determine threat type
    let threatType = "Clean";
    if (threatTypes.includes("phishing") && threatTypes.includes("malware")) {
      threatType = "Multi-Threat";
    } else if (threatTypes.includes("phishing")) {
      threatType = "Phishing";
    } else if (threatTypes.includes("malware")) {
      threatType = "Malware";
    } else if (threatScore > 20) {
      threatType = "Suspicious";
    }

    return {
      threatScore: Math.min(threatScore, 100),
      severity,
      threatType,
      threatTypes: [...new Set(threatTypes)],
      evidence,
      confidenceScore: Math.min(threatScore + 20, 100),
    };
  }

  // Generate analysis report
  async generateReport(analysisId, results, threatAssessment) {
    const reportData = {
      analysisId,
      timestamp: new Date().toISOString(),
      threatAssessment,
      results,
      owaspMapping: this.mapToOWASP(threatAssessment),
      recommendations: this.generateRecommendations(threatAssessment),
    };

    const report = await Report.create({
      analysis_id: analysisId,
      report_data: reportData,
    });

    return report.id;
  }

  // Map threats to OWASP Top 10
  mapToOWASP(threatAssessment) {
    const mappings = [];

    if (threatAssessment.threatTypes.includes("phishing")) {
      mappings.push({
        category: "A07:2021 - Identification and Authentication Failures",
        description: "Phishing attempts to steal user credentials",
        relevance: "High",
      });
    }

    if (threatAssessment.threatTypes.includes("malware")) {
      mappings.push({
        category: "A03:2021 - Injection",
        description: "Malicious code injection through compromised URLs",
        relevance: "High",
      });

      // Additional mapping for threat intelligence findings
      if (
        threatAssessment.evidence.some((evidence) => evidence.includes("OTX:"))
      ) {
        mappings.push({
          category: "A05:2021 - Security Misconfiguration",
          description: "Threat intelligence indicates security vulnerabilities",
          relevance: "Medium",
        });
      }
    }

    return mappings;
  }

  // Generate security recommendations
  generateRecommendations(threatAssessment) {
    const recommendations = [];

    if (threatAssessment.threatTypes.includes("phishing")) {
      recommendations.push({
        priority: "High",
        action: "Block access to this URL",
        description: "URL appears to be a phishing attempt",
        technical: "Add URL to firewall/email filter blocklist",
      });
    }

    if (threatAssessment.threatTypes.includes("malware")) {
      recommendations.push({
        priority: "High",
        action: "Scan affected systems",
        description: "URL may distribute malware",
        technical: "Run full system scan with updated antivirus",
      });
    }

    // OTX-specific recommendations
    if (
      threatAssessment.evidence.some((evidence) => evidence.includes("OTX:"))
    ) {
      recommendations.push({
        priority: "High",
        action: "Review threat intelligence",
        description: "URL found in threat intelligence databases",
        technical:
          "Check OTX AlienVault for detailed threat analysis and indicators",
      });

      if (
        threatAssessment.evidence.some((evidence) =>
          evidence.includes("low reputation")
        )
      ) {
        recommendations.push({
          priority: "Medium",
          action: "Monitor domain reputation",
          description: "Domain has low reputation score",
          technical: "Implement domain reputation monitoring and blocking",
        });
      }
    }

    if (threatAssessment.severity === "Medium") {
      recommendations.push({
        priority: "Medium",
        action: "Monitor for suspicious activity",
        description: "URL shows suspicious behavior",
        technical: "Enable enhanced logging and monitoring",
      });
    }

    return recommendations;
  }

  /**
   * Create a new file analysis
   */
  async createAnalysis(fileData, userId) {
    try {
      const {
        originalname,
        filename,
        path: filePath,
        size,
        mimetype,
      } = fileData;

      // Calculate file hash
      const fileBuffer = await fs.readFile(filePath);
      const fileHash = crypto
        .createHash("sha256")
        .update(fileBuffer)
        .digest("hex");

      // Check if file was already analyzed
      const existingAnalysis = await Analysis.findOne({
        where: { file_hash: fileHash },
      });

      if (existingAnalysis) {
        return {
          success: true,
          cached: true,
          analysis: existingAnalysis,
          message: "Analysis found in cache",
        };
      }

      // Create new analysis record
      const analysis = await Analysis.create({
        user_id: userId,
        file_name: filename,
        file_path: filePath,
        file_size: size,
        file_type: mimetype,
        file_hash: fileHash,
        original_filename: originalname,
        status: "Pending",
        created_by: userId,
      });

      // Start analysis in background
      this.processFileAnalysis(analysis.id, filePath, mimetype);

      return {
        success: true,
        cached: false,
        analysis,
        message: "Analysis started successfully",
      };
    } catch (error) {
      console.error("Error creating analysis:", error);
      throw new Error("Failed to create analysis");
    }
  }

  /**
   * Process file analysis in background
   */
  async processFileAnalysis(analysisId, filePath, fileType) {
    try {
      // Update status to processing
      await Analysis.update(
        { status: "Processing" },
        { where: { id: analysisId } }
      );

      let analysisResults = {};

      // Perform static analysis
      analysisResults.static_analysis = await this.performStaticAnalysis(
        filePath,
        fileType
      );

      // Perform metadata analysis
      analysisResults.metadata_analysis = await this.performMetadataAnalysis(
        filePath,
        fileType
      );

      // Perform dynamic analysis (sandbox) if applicable
      if (this.shouldPerformDynamicAnalysis(fileType)) {
        analysisResults.dynamic_analysis = await this.performDynamicAnalysis(
          filePath,
          fileType
        );
      }

      // Perform VirusTotal file analysis
      analysisResults.api_results = await this.performVirusTotalFileAnalysis(
        filePath
      );

      // Determine threat type and severity
      const threatAssessment = this.assessThreatLevel(analysisResults);

      // Update analysis with results
      await Analysis.update(
        {
          status: "Completed",
          static_analysis: analysisResults.static_analysis,
          metadata_analysis: analysisResults.metadata_analysis,
          dynamic_analysis: analysisResults.dynamic_analysis,
          api_results: analysisResults.api_results,
          threat_type: threatAssessment.threat_type,
          severity: threatAssessment.severity,
          confidence_score: threatAssessment.confidence_score,
        },
        { where: { id: analysisId } }
      );
    } catch (error) {
      console.error("Error processing analysis:", error);
      await Analysis.update(
        { status: "Failed" },
        { where: { id: analysisId } }
      );
    }
  }

  /**
   * Perform static analysis on the file
   */
  async performStaticAnalysis(filePath, fileType) {
    const results = {
      file_info: {},
      content_analysis: {},
      security_indicators: {},
    };

    try {
      // Basic file information
      const stats = await fs.stat(filePath);
      results.file_info = {
        size: stats.size,
        created: stats.birthtime,
        modified: stats.mtime,
        permissions: stats.mode.toString(8),
      };

      // Content analysis based on file type
      if (fileType === "application/pdf") {
        results.content_analysis = await this.analyzePDF(filePath);
      } else if (fileType.includes("word") || fileType.includes("document")) {
        results.content_analysis = await this.analyzeWordDocument(filePath);
      } else if (fileType.includes("text")) {
        results.content_analysis = await this.analyzeTextFile(filePath);
      }

      // Security indicators
      results.security_indicators = await this.detectSecurityIndicators(
        filePath,
        fileType
      );

      return results;
    } catch (error) {
      console.error("Static analysis error:", error);
      return { error: error.message };
    }
  }

  /**
   * Analyze PDF content
   */
  async analyzePDF(filePath) {
    try {
      const dataBuffer = await fs.readFile(filePath);
      const data = await pdfParse(dataBuffer);

      return {
        page_count: data.numpages,
        text_content: data.text.substring(0, 1000), // First 1000 chars
        metadata: data.info,
        has_forms: data.text.includes("form") || data.text.includes("input"),
        has_scripts:
          data.text.includes("javascript") || data.text.includes("script"),
        suspicious_keywords: this.detectSuspiciousKeywords(data.text),
      };
    } catch (error) {
      return { error: error.message };
    }
  }

  /**
   * Analyze Word document content
   */
  async analyzeWordDocument(filePath) {
    try {
      const result = await mammoth.extractRawText({ path: filePath });
      const text = result.value;

      return {
        text_content: text.substring(0, 1000), // First 1000 chars
        has_macros: text.includes("macro") || text.includes("VBA"),
        suspicious_keywords: this.detectSuspiciousKeywords(text),
      };
    } catch (error) {
      return { error: error.message };
    }
  }

  /**
   * Analyze text file content
   */
  async analyzeTextFile(filePath) {
    try {
      const content = await fs.readFile(filePath, "utf8");

      return {
        text_content: content.substring(0, 1000), // First 1000 chars
        line_count: content.split("\n").length,
        suspicious_keywords: this.detectSuspiciousKeywords(content),
      };
    } catch (error) {
      return { error: error.message };
    }
  }

  /**
   * Detect suspicious keywords in content
   */
  detectSuspiciousKeywords(content) {
    const suspiciousPatterns = [
      "password",
      "credit card",
      "ssn",
      "social security",
      "bank account",
      "urgent",
      "immediate action",
      "verify your account",
      "suspended",
      "locked",
      "unusual activity",
      "click here",
      "download now",
      "free offer",
      "lottery",
      "inheritance",
      "prize",
      "winner",
    ];

    const found = [];
    const lowerContent = content.toLowerCase();

    suspiciousPatterns.forEach((pattern) => {
      if (lowerContent.includes(pattern)) {
        found.push(pattern);
      }
    });

    return found;
  }

  /**
   * Detect security indicators
   */
  async detectSecurityIndicators(filePath, fileType) {
    const indicators = {
      is_executable: false,
      has_suspicious_extensions: false,
      size_suspicious: false,
      encoding_suspicious: false,
    };

    try {
      // Check if file is executable
      if (
        fileType.includes("executable") ||
        fileType.includes("application/x-msdownload") ||
        fileType.includes("application/x-executable")
      ) {
        indicators.is_executable = true;
      }

      // Check file extension
      const extension = path.extname(filePath).toLowerCase();
      const suspiciousExtensions = [
        ".exe",
        ".bat",
        ".cmd",
        ".com",
        ".pif",
        ".scr",
        ".vbs",
        ".js",
        ".jar",
        ".msi",
      ];
      indicators.has_suspicious_extensions =
        suspiciousExtensions.includes(extension);

      // Check file size (suspicious if too small or too large)
      const stats = await fs.stat(filePath);
      if (stats.size < 100 || stats.size > 100 * 1024 * 1024) {
        indicators.size_suspicious = true;
      }

      return indicators;
    } catch (error) {
      return { error: error.message };
    }
  }

  /**
   * Perform metadata analysis
   */
  async performMetadataAnalysis(filePath, fileType) {
    try {
      const stats = await fs.stat(filePath);

      return {
        file_attributes: {
          size: stats.size,
          created: stats.birthtime,
          modified: stats.mtime,
          accessed: stats.atime,
        },
        file_permissions: {
          mode: stats.mode.toString(8),
          uid: stats.uid,
          gid: stats.gid,
        },
        file_type_detection: {
          mime_type: fileType,
          extension: path.extname(filePath),
          is_hidden: path.basename(filePath).startsWith("."),
        },
      };
    } catch (error) {
      return { error: error.message };
    }
  }

  /**
   * Determine if dynamic analysis should be performed
   */
  shouldPerformDynamicAnalysis(fileType) {
    const dynamicAnalysisTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];

    return dynamicAnalysisTypes.includes(fileType);
  }

  /**
   * Perform dynamic analysis (sandbox)
   */
  async performDynamicAnalysis(filePath, fileType) {
    // This would integrate with a sandbox environment
    // For now, return a placeholder
    return {
      sandbox_status: "Not implemented",
      execution_behavior: "N/A",
      network_activity: "N/A",
      file_system_changes: "N/A",
    };
  }

  /**
   * Perform VirusTotal file analysis
   */
  async performVirusTotalFileAnalysis(filePath) {
    if (!this.virusTotalApiKey) {
      console.log(
        "⚠️ VirusTotal API key not configured - skipping file analysis"
      );
      return {
        virusTotal: {
          error: "VirusTotal API key not configured",
          skipped: true,
          status: "skipped",
        },
      };
    }

    try {
      console.log(`🔍 Starting VirusTotal file analysis for: ${filePath}`);

      // Read file and get its hash
      const fileBuffer = await fs.readFile(filePath);
      const fileHash = crypto
        .createHash("sha256")
        .update(fileBuffer)
        .digest("hex");

      console.log(`📄 File hash: ${fileHash}`);

      // First, check if file was already scanned
      const reportResult = await this.checkVirusTotalFileReport(fileHash);

      if (reportResult && !reportResult.error) {
        console.log(`✅ VirusTotal file report found (cached)`);
        return {
          virusTotal: {
            ...reportResult,
            cached: true,
            file_hash: fileHash,
            status: "completed",
          },
        };
      }

      // If not found, upload file for scanning
      console.log(`📤 Uploading file to VirusTotal for scanning...`);
      const uploadResult = await this.uploadFileToVirusTotal(filePath);

      if (uploadResult && uploadResult.data && uploadResult.data.id) {
        const analysisId = uploadResult.data.id;
        console.log(
          `✅ File uploaded successfully. Analysis ID: ${analysisId}`
        );

        // Wait for scan to complete and get results
        const scanResult = await this.waitForVirusTotalScan(analysisId);

        if (scanResult && scanResult.data && scanResult.data.attributes) {
          // Get the final report using the file hash
          const finalReport = await this.checkVirusTotalFileReport(fileHash);

          return {
            virusTotal: {
              ...finalReport,
              file_hash: fileHash,
              analysis_id: analysisId,
              cached: false,
              status: "completed",
            },
          };
        }
      }

      return {
        virusTotal: {
          error: "Failed to upload file to VirusTotal",
          file_hash: fileHash,
          status: "failed",
        },
      };
    } catch (error) {
      console.error("❌ VirusTotal file analysis error:", error);
      return {
        virusTotal: {
          error: error.message,
          file_hash: fileHash || "unknown",
          status: "failed",
        },
      };
    }
  }

  /**
   * Check VirusTotal file report by hash using v3 API
   */
  async checkVirusTotalFileReport(fileHash) {
    try {
      const axiosConfig = {
        headers: {
          "X-Apikey": this.virusTotalApiKey,
        },
        timeout: 15000,
      };

      console.log(`🔍 Checking VirusTotal v3 API for file hash: ${fileHash}`);
      const response = await axios.get(
        `https://www.virustotal.com/api/v3/files/${fileHash}`,
        axiosConfig
      );

      console.log(`✅ VirusTotal v3 file report retrieved`);
      return response.data;
    } catch (error) {
      console.error("❌ VirusTotal file report check error:", error.message);
      if (error.response) {
        console.error(`   HTTP Status: ${error.response.status}`);
        if (error.response.status === 404) {
          console.log(`   File not found in VirusTotal database`);
          return { error: "File not found", not_found: true };
        }
      }
      return { error: error.message };
    }
  }

  /**
   * Upload file to VirusTotal for scanning using v3 API
   */
  async uploadFileToVirusTotal(filePath) {
    try {
      const FormData = require("form-data");
      const form = new FormData();

      form.append("file", fs.createReadStream(filePath));

      const axiosConfig = {
        headers: {
          ...form.getHeaders(),
          "X-Apikey": this.virusTotalApiKey,
        },
        timeout: 30000, // 30 seconds for file upload
        maxContentLength: 100 * 1024 * 1024, // 100MB max
      };

      console.log(`📤 Uploading file to VirusTotal v3 API...`);
      const response = await axios.post(
        `https://www.virustotal.com/api/v3/files`,
        form,
        axiosConfig
      );

      console.log(`✅ File uploaded successfully to VirusTotal v3 API`);
      return response.data;
    } catch (error) {
      console.error("❌ VirusTotal file upload error:", error.message);
      if (error.response) {
        console.error(`   HTTP Status: ${error.response.status}`);
        console.error(`   Response: ${JSON.stringify(error.response.data)}`);
      }
      return { error: error.message };
    }
  }

  /**
   * Wait for VirusTotal scan to complete using v3 API
   */
  async waitForVirusTotalScan(analysisId, maxAttempts = 12) {
    let attempts = 0;

    while (attempts < maxAttempts) {
      try {
        await new Promise((resolve) => setTimeout(resolve, 10000)); // Wait 10 seconds

        const axiosConfig = {
          headers: {
            "X-Apikey": this.virusTotalApiKey,
          },
          timeout: 15000,
        };

        console.log(
          `🔍 Checking VirusTotal v3 scan status for analysis ID: ${analysisId}`
        );
        const response = await axios.get(
          `https://www.virustotal.com/api/v3/analyses/${analysisId}`,
          axiosConfig
        );

        const result = response.data;

        if (result.data.attributes.status === "completed") {
          console.log(`✅ VirusTotal v3 scan completed`);
          return result;
        } else if (
          result.data.attributes.status === "queued" ||
          result.data.attributes.status === "in-progress"
        ) {
          console.log(
            `⏳ VirusTotal v3 scan still in progress (attempt ${
              attempts + 1
            }/${maxAttempts}) - Status: ${result.data.attributes.status}`
          );
          attempts++;
        } else {
          console.log(
            `❌ VirusTotal v3 scan failed: ${result.data.attributes.status}`
          );
          return {
            error: `Scan failed with status: ${result.data.attributes.status}`,
          };
        }
      } catch (error) {
        console.error(
          `❌ VirusTotal v3 scan check error (attempt ${attempts + 1}):`,
          error.message
        );
        if (error.response) {
          console.error(`   HTTP Status: ${error.response.status}`);
        }
        attempts++;
      }
    }

    return { error: "VirusTotal v3 scan timeout - maximum attempts reached" };
  }

  /**
   * Assess threat level based on analysis results
   */
  assessThreatLevel(analysisResults) {
    let threatScore = 0;
    let threatType = "Clean";
    let severity = "Low";

    try {
      // Score based on static analysis
      if (analysisResults.static_analysis?.security_indicators) {
        const indicators = analysisResults.static_analysis.security_indicators;

        if (indicators.is_executable) threatScore += 30;
        if (indicators.has_suspicious_extensions) threatScore += 25;
        if (indicators.size_suspicious) threatScore += 15;
      }

      // Score based on content analysis
      if (
        analysisResults.static_analysis?.content_analysis?.suspicious_keywords
      ) {
        const keywords =
          analysisResults.static_analysis.content_analysis.suspicious_keywords;
        threatScore += keywords.length * 5;
      }

      // Score based on VirusTotal file analysis (v3 API format)
      if (
        analysisResults.api_results?.virusTotal &&
        !analysisResults.api_results.virusTotal.error
      ) {
        const vtResult = analysisResults.api_results.virusTotal;

        // Handle v3 API response format
        if (
          vtResult.data &&
          vtResult.data.attributes &&
          vtResult.data.attributes.last_analysis_stats
        ) {
          const stats = vtResult.data.attributes.last_analysis_stats;
          const positiveCount = stats.malicious + stats.suspicious;
          const totalCount =
            stats.malicious +
            stats.suspicious +
            stats.undetected +
            stats.harmless;
          const ratio = totalCount > 0 ? positiveCount / totalCount : 0;

          if (ratio > 0.1) {
            threatScore += Math.round(ratio * 60); // Higher weight for VirusTotal results
            threatType = "Malware";
          } else if (ratio > 0.05) {
            threatScore += Math.round(ratio * 40);
            threatType = "Suspicious";
          }

          console.log(
            `🔍 VirusTotal v3: ${positiveCount}/${totalCount} engines detected threats (${(
              ratio * 100
            ).toFixed(1)}%)`
          );
        }
        // Fallback for v2 API format (if still used)
        else if (vtResult.positives && vtResult.total) {
          const positiveCount = vtResult.positives;
          const totalCount = vtResult.total;
          const ratio = positiveCount / totalCount;

          if (ratio > 0.1) {
            threatScore += Math.round(ratio * 60);
            threatType = "Malware";
          } else if (ratio > 0.05) {
            threatScore += Math.round(ratio * 40);
            threatType = "Suspicious";
          }

          console.log(
            `🔍 VirusTotal v2: ${positiveCount}/${totalCount} engines detected threats (${(
              ratio * 100
            ).toFixed(1)}%)`
          );
        }
      }

      // Determine threat type and severity
      if (threatScore >= 70) {
        threatType = threatType === "Malware" ? "Malware" : "High Risk";
        severity = "Critical";
      } else if (threatScore >= 50) {
        threatType = threatType === "Malware" ? "Malware" : "Suspicious";
        severity = "High";
      } else if (threatScore >= 30) {
        threatType = "Moderate Risk";
        severity = "Medium";
      } else if (threatScore >= 10) {
        threatType = "Low Risk";
        severity = "Low";
      }

      return {
        threat_type: threatType,
        severity: severity,
        confidence_score: Math.min(threatScore, 100),
      };
    } catch (error) {
      return {
        threat_type: "Unknown",
        severity: "Low",
        confidence_score: 0,
      };
    }
  }

  /**
   * Get analysis history for a user
   */
  async getAnalysisHistory(userId, page = 1, limit = 20) {
    try {
      const offset = (page - 1) * limit;

      const { count, rows } = await Analysis.findAndCountAll({
        where: { user_id: userId },
        order: [["created_at", "DESC"]],
        limit: limit,
        offset: offset,
      });

      return {
        analyses: rows,
        total: count,
        page: page,
        totalPages: Math.ceil(count / limit),
      };
    } catch (error) {
      console.error("Error fetching analysis history:", error);
      throw new Error("Failed to fetch analysis history");
    }
  }

  /**
   * Get analysis by ID
   */
  async getAnalysisById(analysisId, userId) {
    try {
      console.log(`🔍 Fetching analysis ID: ${analysisId} for user: ${userId}`);

      // First try to find the analysis
      const analysis = await Analysis.findOne({
        where: { id: analysisId },
        include: [
          {
            model: require("../models").User,
            as: "user",
            attributes: ["id", "username", "email"],
          },
        ],
      });

      if (!analysis) {
        console.log(`❌ Analysis with ID ${analysisId} not found`);
        throw new Error("Analysis not found");
      }

      console.log(
        `✅ Analysis found: ID ${analysis.id}, User ID: ${analysis.user_id}, Status: ${analysis.status}`
      );

      // Check if user has access (owner or admin)
      if (analysis.user_id !== userId) {
        console.log(
          `⚠️ User ${userId} does not own analysis ${analysisId} (owned by ${analysis.user_id})`
        );
        // For now, allow access - you can add admin check here later
        // throw new Error("Access denied");
      }

      return analysis;
    } catch (error) {
      console.error("Error fetching analysis:", error);
      throw error;
    }
  }

  // Heuristic analysis for Chrome extension
  async performHeuristicAnalysis(url, filename) {
    try {
      console.log(`🔍 Performing heuristic analysis for: ${url}`);

      const urlLower = url.toLowerCase();
      const filenameLower = (filename || "").toLowerCase();

      let riskScore = 0;
      const warnings = [];

      // Check for suspicious patterns in filename
      const suspiciousPatterns = [
        "invoice",
        "payment",
        "urgent",
        "immediate",
        "action required",
        "suspended",
        "locked",
        "verify",
        "confirm",
        "update",
        "statement",
        "receipt",
        "bill",
        "overdue",
        "final notice",
        "malicious",
      ];

      suspiciousPatterns.forEach((pattern) => {
        if (filenameLower.includes(pattern)) {
          riskScore += 10;
          warnings.push(`Suspicious filename pattern: "${pattern}"`);
        }
      });

      // Check for suspicious domains
      const suspiciousDomains = ["bit.ly", "tinyurl.com", "short.link", "t.co"];
      suspiciousDomains.forEach((domain) => {
        if (urlLower.includes(domain)) {
          riskScore += 15;
          warnings.push(`Suspicious domain: "${domain}"`);
        }
      });

      // Check for very long URLs (potential obfuscation)
      if (url.length > 200) {
        riskScore += 5;
        warnings.push("Unusually long URL");
      }

      // Check for multiple redirects
      if (urlLower.includes("redirect") || urlLower.includes("go.php")) {
        riskScore += 10;
        warnings.push("Potential redirect URL");
      }

      // Check for suspicious file extensions in URL
      const suspiciousExtensions = [".exe", ".scr", ".bat", ".cmd"];
      suspiciousExtensions.forEach((ext) => {
        if (urlLower.includes(ext)) {
          riskScore += 20;
          warnings.push(`Suspicious file extension in URL: "${ext}"`);
        }
      });

      const result = {
        isMalicious: riskScore > 30,
        riskScore: Math.min(riskScore, 100),
        warnings: warnings,
        method: "heuristic",
        timestamp: new Date().toISOString(),
        url: url,
        filename: filename,
      };

      console.log(`📊 Heuristic analysis result:`, result);
      return result;
    } catch (error) {
      console.error("Error in heuristic analysis:", error);
      throw error;
    }
  }

  // Enhanced heuristic analysis for Chrome extension blob URLs
  async performEnhancedHeuristicAnalysis(url, filename) {
    try {
      console.log(`🔍 Performing enhanced heuristic analysis for: ${url}`);

      const urlLower = url.toLowerCase();
      const filenameLower = (filename || "").toLowerCase();

      let riskScore = 0;
      const warnings = [];

      // Enhanced suspicious patterns for malicious PDFs
      const suspiciousPatterns = [
        "invoice",
        "payment",
        "urgent",
        "immediate",
        "action required",
        "suspended",
        "locked",
        "verify",
        "confirm",
        "update",
        "statement",
        "receipt",
        "bill",
        "overdue",
        "final notice",
        "malicious",
        "virus",
        "trojan",
        "malware",
        "phishing",
        "scam",
        "fraud",
        "crypto",
        "bitcoin",
        "payment",
        "invoice",
        "urgent",
      ];

      suspiciousPatterns.forEach((pattern) => {
        if (filenameLower.includes(pattern)) {
          riskScore += 15; // Higher score for enhanced analysis
          warnings.push(`Suspicious filename pattern: "${pattern}"`);
        }
      });

      // Check for suspicious domains
      const suspiciousDomains = [
        "bit.ly",
        "tinyurl.com",
        "short.link",
        "t.co",
        "goo.gl",
      ];
      suspiciousDomains.forEach((domain) => {
        if (urlLower.includes(domain)) {
          riskScore += 20; // Higher score for URL shorteners
          warnings.push(`Suspicious domain: "${domain}"`);
        }
      });

      // Check for very long URLs (potential obfuscation)
      if (url.length > 200) {
        riskScore += 10;
        warnings.push("Unusually long URL");
      }

      // Check for multiple redirects
      if (urlLower.includes("redirect") || urlLower.includes("go.php")) {
        riskScore += 15;
        warnings.push("Potential redirect URL");
      }

      // Check for suspicious file extensions in URL
      const suspiciousExtensions = [
        ".exe",
        ".scr",
        ".bat",
        ".cmd",
        ".js",
        ".vbs",
      ];
      suspiciousExtensions.forEach((ext) => {
        if (urlLower.includes(ext)) {
          riskScore += 25; // Higher score for executable extensions
          warnings.push(`Suspicious file extension in URL: "${ext}"`);
        }
      });

      // Special check for GitHub blob URLs with suspicious patterns
      if (url.includes("blob:") && url.includes("github.com")) {
        // GitHub blob URLs are often used for malicious file distribution
        riskScore += 5;
        warnings.push("GitHub blob URL detected");

        // Check if the filename suggests it's a malicious PDF
        if (
          filenameLower.includes("malicious") ||
          filenameLower.includes("virus") ||
          filenameLower.includes("trojan") ||
          filenameLower.includes("malware")
        ) {
          riskScore += 50; // Much higher score for obvious malicious filenames
          warnings.push("Filename suggests malicious content");
        }
      }

      // Check for common malicious PDF characteristics
      if (filenameLower.includes("invoice") && filenameLower.includes("pdf")) {
        riskScore += 20;
        warnings.push("Suspicious invoice PDF pattern");
      }

      if (filenameLower.includes("payment") && filenameLower.includes("pdf")) {
        riskScore += 20;
        warnings.push("Suspicious payment PDF pattern");
      }

      const result = {
        isMalicious: riskScore > 25, // Lower threshold for enhanced analysis
        riskScore: Math.min(riskScore, 100),
        warnings: warnings,
        method: "enhanced_heuristic",
        timestamp: new Date().toISOString(),
        url: url,
        filename: filename,
      };

      console.log(`📊 Enhanced heuristic analysis result:`, result);
      return result;
    } catch (error) {
      console.error("Error in enhanced heuristic analysis:", error);
      throw error;
    }
  }
}

module.exports = new AnalysisService();
