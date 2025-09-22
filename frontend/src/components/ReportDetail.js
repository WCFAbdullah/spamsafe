import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { reportsAPI } from "../services/api";
import {
  ArrowLeftIcon,
  DocumentTextIcon,
  ArrowDownTrayIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
  ShieldExclamationIcon,
  BugAntIcon,
  GlobeAltIcon,
  DocumentMagnifyingGlassIcon,
  FingerPrintIcon,
} from "@heroicons/react/24/outline";
import {
  GeneralData,
  WhoisData,
  MalwareData,
  PassiveDNSData,
  URLListData,
  PulseData,
  DataTable,
} from "./threat-intelligence";

const ReportDetail = () => {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReport();
  }, [id]);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const response = await reportsAPI.getReport(id);
      setReport(response.data);
    } catch (error) {
      console.error("Failed to fetch report:", error);
      setError("Failed to load report details");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format = "PDF") => {
    try {
      const response = await reportsAPI.exportReport(id, format);

      // Create download link
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `report-${id}.${format.toLowerCase()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to export report:", error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Completed":
        return <CheckCircleIcon className="h-6 w-6 text-success-600" />;
      case "Processing":
        return <ClockIcon className="h-6 w-6 text-primary-600" />;
      case "Failed":
        return <XCircleIcon className="h-6 w-6 text-danger-600" />;
      default:
        return <ClockIcon className="h-6 w-6 text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "text-success-600 bg-success-100 dark:bg-success-900/20";
      case "Processing":
        return "text-primary-600 bg-primary-100 dark:bg-primary-900/20";
      case "Failed":
        return "text-danger-600 bg-danger-100 dark:bg-danger-900/20";
      default:
        return "text-gray-600 bg-gray-100 dark:bg-gray-900/20";
    }
  };

  const getThreatTypeColor = (threatType) => {
    switch (threatType) {
      case "Phishing":
        return "text-danger-600 bg-danger-100 dark:bg-danger-900/20";
      case "Malware":
        return "text-warning-600 bg-warning-100 dark:bg-warning-900/20";
      case "Multi-Threat":
        return "text-danger-600 bg-danger-100 dark:bg-danger-900/20";
      case "Suspicious":
        return "text-warning-600 bg-warning-100 dark:bg-warning-900/20";
      default:
        return "text-success-600 bg-success-100 dark:bg-success-900/20";
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "Critical":
        return "text-red-600 bg-red-100 dark:bg-red-900/20";
      case "High":
        return "text-orange-600 bg-orange-100 dark:bg-orange-900/20";
      case "Medium":
        return "text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20";
      case "Low":
        return "text-green-600 bg-green-100 dark:bg-green-900/20";
      default:
        return "text-gray-600 bg-gray-100 dark:bg-gray-900/20";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="text-center">
            <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-danger-500" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
              Report not found
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {error || "The requested report could not be found."}
            </p>
            <div className="mt-6">
              <Link to="/reports" className="btn-secondary">
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Back to Reports
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const reportData = report.reportData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3">
              <Link
                to="/reports"
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <ArrowLeftIcon className="h-5 w-5" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Report Details
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Analysis report for {report?.url}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleExport("PDF")}
              className="btn-primary flex items-center"
            >
              <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
              Export PDF
            </button>
          </div>
        </div>
      </div>

      {/* Analysis Summary */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Analysis Summary
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <div className="flex items-center">
              <GlobeAltIcon className="h-5 w-5 text-gray-400 mr-2" />
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  URL
                </p>
                <p className="text-sm text-gray-900 dark:text-white truncate">
                  {report?.url}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <div className="flex items-center">
              {getStatusIcon(report?.status)}
              <div className="ml-2">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Status
                </p>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                    report?.status
                  )}`}
                >
                  {report?.status}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <div className="flex items-center">
              <ShieldExclamationIcon className="h-5 w-5 text-gray-400 mr-2" />
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Threat Type
                </p>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getThreatTypeColor(
                    report?.threatType
                  )}`}
                >
                  {report?.threatType || "Clean"}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <div className="flex items-center">
              <BugAntIcon className="h-5 w-5 text-gray-400 mr-2" />
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Severity
                </p>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(
                    report?.severity
                  )}`}
                >
                  {report?.severity || "Low"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {report?.confidenceScore && (
          <div className="mt-4 bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <div className="flex items-center">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 mr-2" />
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Confidence Score
                </p>
                <div className="flex items-center mt-1">
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 mr-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: `${report.confidenceScore}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {report.confidenceScore}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Evidence and Findings */}
      {reportData?.threatAssessment?.evidence &&
        reportData.threatAssessment.evidence.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Evidence & Findings
            </h2>
            <div className="space-y-3">
              {reportData.threatAssessment.evidence.map((evidence, index) => (
                <div
                  key={index}
                  className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <ExclamationTriangleIcon className="h-5 w-5 text-warning-500 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-gray-900 dark:text-white">
                    {typeof evidence === "string" ? (
                      <p>{evidence}</p>
                    ) : typeof evidence === "object" && evidence !== null ? (
                      <div className="space-y-1">
                        {Object.entries(evidence).map(([key, value]) => (
                          <p key={key}>
                            <strong>
                              {key.charAt(0).toUpperCase() + key.slice(1)}:
                            </strong>{" "}
                            {String(value)}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <p>{String(evidence)}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      {/* Threat Intelligence Data */}
      {reportData?.results && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Threat Intelligence Analysis
          </h2>

          {/* OTX Threat Intelligence Data */}
          {reportData.results.api?.otx && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                OTX AlienVault Threat Intelligence
              </h2>

              {/* URL Analysis Card */}
              {reportData.results.api.otx.url && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-blue-200 dark:border-blue-700 p-6">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                    <GlobeAltIcon className="h-6 w-6 text-blue-500 mr-3" />
                    URL Analysis
                  </h3>
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          URL
                        </p>
                        <p className="text-sm text-gray-900 dark:text-white font-medium">
                          {reportData.results.api.otx.url.indicator}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Domain
                        </p>
                        <p className="text-sm text-gray-900 dark:text-white font-medium">
                          {reportData.results.api.otx.url.domain}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Hostname
                        </p>
                        <p className="text-sm text-gray-900 dark:text-white font-medium">
                          {reportData.results.api.otx.url.hostname}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Threat Pulses
                        </p>
                        <p className="text-sm text-gray-900 dark:text-white font-medium">
                          {reportData.results.api.otx.url.pulse_info?.count ||
                            0}
                        </p>
                      </div>
                    </div>

                    {/* Validation Info */}
                    {reportData.results.api.otx.url.validation &&
                      reportData.results.api.otx.url.validation.length > 0 && (
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                            Validation
                          </p>
                          <div className="space-y-1">
                            {reportData.results.api.otx.url.validation.map(
                              (validation, index) => (
                                <div
                                  key={index}
                                  className="flex items-center space-x-2"
                                >
                                  <CheckCircleIcon className="h-4 w-4 text-green-500" />
                                  <span className="text-sm text-gray-900 dark:text-white">
                                    {validation.name}: {validation.message}
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              )}

              {/* Domain General Information Card */}
              {reportData.results.api.otx.domain?.general && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-green-200 dark:border-green-700 p-6">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                    <GlobeAltIcon className="h-6 w-6 text-green-500 mr-3" />
                    Domain General Information
                  </h3>
                  <GeneralData
                    generalData={reportData.results.api.otx.domain.general}
                  />
                </div>
              )}

              {/* WHOIS Data Card */}
              {reportData.results.api.otx.domain?.whois && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-purple-200 dark:border-purple-700 p-6">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                    <DocumentMagnifyingGlassIcon className="h-6 w-6 text-purple-500 mr-3" />
                    WHOIS Registration Data
                  </h3>
                  <WhoisData
                    whoisData={reportData.results.api.otx.domain.whois}
                  />
                </div>
              )}

              {/* Malware Data Card */}
              {reportData.results.api.otx.domain?.malware && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-red-200 dark:border-red-700 p-6">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                    <ShieldExclamationIcon className="h-6 w-6 text-red-500 mr-3" />
                    Malware Analysis
                  </h3>
                  <MalwareData
                    malwareData={reportData.results.api.otx.domain.malware}
                  />
                </div>
              )}

              {/* Passive DNS Data Card */}
              {reportData.results.api.otx.domain?.passive_dns && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-orange-200 dark:border-orange-700 p-6">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                    <FingerPrintIcon className="h-6 w-6 text-orange-500 mr-3" />
                    Passive DNS Records
                  </h3>
                  <PassiveDNSData
                    passiveDnsData={
                      reportData.results.api.otx.domain.passive_dns
                    }
                  />
                </div>
              )}

              {/* URL List Data Card */}
              {reportData.results.api.otx.domain?.url_list && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-indigo-200 dark:border-indigo-700 p-6">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                    <GlobeAltIcon className="h-6 w-6 text-indigo-500 mr-3" />
                    Associated URLs
                  </h3>
                  <URLListData
                    urlListData={reportData.results.api.otx.domain.url_list}
                  />
                </div>
              )}

              {/* Pulse Data Card */}
              {reportData.results.api.otx.domain?.general?.pulse_info
                ?.pulses && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-yellow-200 dark:border-yellow-700 p-6">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                    <ExclamationTriangleIcon className="h-6 w-6 text-yellow-500 mr-3" />
                    Threat Intelligence Pulses
                  </h3>
                  <PulseData
                    pulseData={
                      reportData.results.api.otx.domain.general.pulse_info
                    }
                  />
                </div>
              )}
            </div>
          )}

          {/* VirusTotal Data */}
          {reportData.results.api?.virusTotal &&
            !reportData.results.api.virusTotal.skipped && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-yellow-200 dark:border-yellow-700 p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <ShieldExclamationIcon className="h-6 w-6 text-yellow-500 mr-3" />
                  VirusTotal Analysis
                </h3>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <pre className="text-sm text-gray-900 dark:text-white whitespace-pre-wrap overflow-x-auto">
                    {JSON.stringify(reportData.results.api.virusTotal, null, 2)}
                  </pre>
                </div>
              </div>
            )}

          {/* PhishTank Data */}
          {reportData.results.api?.phishTank &&
            !reportData.results.api.phishTank.skipped && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-red-200 dark:border-red-700 p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <ExclamationTriangleIcon className="h-6 w-6 text-red-500 mr-3" />
                  PhishTank Analysis
                </h3>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <pre className="text-sm text-gray-900 dark:text-white whitespace-pre-wrap overflow-x-auto">
                    {JSON.stringify(reportData.results.api.phishTank, null, 2)}
                  </pre>
                </div>
              </div>
            )}

          {/* Sandbox Results */}
          {reportData.results.sandbox && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-purple-200 dark:border-purple-700 p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                <BugAntIcon className="h-6 w-6 text-purple-500 mr-3" />
                Sandbox Analysis
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Status:
                  </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      reportData.results.sandbox.status === "completed"
                        ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                        : reportData.results.sandbox.status === "failed"
                        ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                        : "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200"
                    }`}
                  >
                    {reportData.results.sandbox.status}
                  </span>
                </div>
                {reportData.results.sandbox.method && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Method:
                    </span>
                    <span className="text-sm text-gray-900 dark:text-white">
                      {reportData.results.sandbox.method}
                    </span>
                  </div>
                )}
                {reportData.results.sandbox.findings &&
                  reportData.results.sandbox.findings.length > 0 && (
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Findings:
                      </span>
                      <div className="mt-2 space-y-2">
                        {reportData.results.sandbox.findings.map(
                          (finding, index) => (
                            <div
                              key={index}
                              className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3"
                            >
                              <pre className="text-sm text-gray-900 dark:text-white whitespace-pre-wrap">
                                {JSON.stringify(finding, null, 2)}
                              </pre>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}
                {reportData.results.sandbox.error && (
                  <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3">
                    <p className="text-sm text-red-800 dark:text-red-200">
                      {reportData.results.sandbox.error}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recommendations */}
      {reportData?.recommendations && reportData.recommendations.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Security Recommendations
          </h2>
          <div className="space-y-3">
            {reportData.recommendations.map((recommendation, index) => (
              <div
                key={index}
                className="flex items-start space-x-3 p-3 bg-success-50 dark:bg-success-900/20 rounded-lg"
              >
                <CheckCircleIcon className="h-5 w-5 text-success-500 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-gray-900 dark:text-white">
                  {typeof recommendation === "string" ? (
                    <p>{recommendation}</p>
                  ) : typeof recommendation === "object" &&
                    recommendation !== null ? (
                    <div className="space-y-2">
                      {recommendation.description && (
                        <p>
                          <strong>Description:</strong>{" "}
                          {recommendation.description}
                        </p>
                      )}
                      {recommendation.action && (
                        <p>
                          <strong>Action:</strong> {recommendation.action}
                        </p>
                      )}
                      {recommendation.priority && (
                        <p>
                          <strong>Priority:</strong> {recommendation.priority}
                        </p>
                      )}
                      {recommendation.technical && (
                        <p>
                          <strong>Technical Details:</strong>{" "}
                          {recommendation.technical}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p>{String(recommendation)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Report Metadata */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Report Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500 dark:text-gray-400">Report ID</p>
            <p className="text-gray-900 dark:text-white font-medium">
              {report.reportId}
            </p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400">Analysis ID</p>
            <p className="text-gray-900 dark:text-white font-medium">
              {report.analysisId}
            </p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400">Report Type</p>
            <p className="text-gray-900 dark:text-white font-medium">
              {report.reportType}
            </p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400">Created</p>
            <p className="text-gray-900 dark:text-white font-medium">
              {new Date(report.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Complete Data Structure */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Complete Report Data Structure
        </h2>
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <pre className="text-xs text-gray-900 dark:text-white whitespace-pre-wrap overflow-x-auto max-h-96 overflow-y-auto">
            {JSON.stringify(report, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default ReportDetail;
