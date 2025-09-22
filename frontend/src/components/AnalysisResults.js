import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { analysisAPI } from "../services/api";
import {
  ArrowLeftIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
  ShieldExclamationIcon,
  BugAntIcon,
  GlobeAltIcon,
  DocumentIcon,
  FolderIcon,
  CodeBracketIcon,
  CpuChipIcon,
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

const AnalysisResults = () => {
  const { id } = useParams();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAnalysis();
  }, [id]);

  const fetchAnalysis = async () => {
    try {
      setLoading(true);
      const response = await analysisAPI.getById(id);
      // Handle the data structure - backend returns { data: {...} }
      const analysisData = response.data.data || response.data;
      setAnalysis(analysisData);
    } catch (error) {
      console.error("Failed to fetch analysis:", error);
      setError("Failed to load analysis details");
    } finally {
      setLoading(false);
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

  const getApiStatusIcon = (status) => {
    switch (status) {
      case "completed":
      case "success":
        return <CheckCircleIcon className="h-4 w-4 text-success-600" />;
      case "failed":
        return <XCircleIcon className="h-4 w-4 text-danger-600" />;
      case "skipped":
        return <ClockIcon className="h-4 w-4 text-gray-400" />;
      default:
        return <ClockIcon className="h-4 w-4 text-gray-400" />;
    }
  };

  const getApiStatusColor = (status) => {
    switch (status) {
      case "completed":
      case "success":
        return "text-success-600 bg-success-100 dark:bg-success-900/20";
      case "failed":
        return "text-danger-600 bg-danger-100 dark:bg-danger-900/20";
      case "skipped":
        return "text-gray-600 bg-gray-100 dark:bg-gray-900/20";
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

  if (error || !analysis) {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="text-center">
            <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-danger-500" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
              Analysis not found
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {error || "The requested analysis could not be found."}
            </p>
            <div className="mt-6">
              <Link to="/analysis" className="btn-secondary">
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Back to Analysis
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const apiResults = analysis.api_results;
  const sandboxResults = analysis.sandbox_output;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3">
              <Link
                to="/analysis"
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <ArrowLeftIcon className="h-5 w-5" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Analysis Results
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Detailed results for{" "}
                  {analysis.original_filename ||
                    analysis.file_name ||
                    analysis.url}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {analysis.report && (
              <Link
                to={`/reports/${analysis.report.id}`}
                className="btn-primary flex items-center"
              >
                <DocumentTextIcon className="h-4 w-4 mr-2" />
                View Report
              </Link>
            )}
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
              {analysis.file_name ? (
                <DocumentIcon className="h-5 w-5 text-gray-400 mr-2" />
              ) : (
                <GlobeAltIcon className="h-5 w-5 text-gray-400 mr-2" />
              )}
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {analysis.file_name ? "File" : "URL"}
                </p>
                <p className="text-sm text-gray-900 dark:text-white truncate">
                  {analysis.original_filename ||
                    analysis.file_name ||
                    analysis.url}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <div className="flex items-center">
              {getStatusIcon(analysis.status)}
              <div className="ml-2">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Status
                </p>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                    analysis.status
                  )}`}
                >
                  {analysis.status}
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
                    analysis.threat_type
                  )}`}
                >
                  {analysis.threat_type || "Clean"}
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
                    analysis.severity
                  )}`}
                >
                  {analysis.severity || "Low"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {analysis.confidence_score && (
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
                      style={{ width: `${analysis.confidence_score}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {analysis.confidence_score}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* File Information */}
        {analysis.file_name && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <div className="flex items-center">
                <FolderIcon className="h-5 w-5 text-gray-400 mr-2" />
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    File Size
                  </p>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {(analysis.file_size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <div className="flex items-center">
                <DocumentIcon className="h-5 w-5 text-gray-400 mr-2" />
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    File Type
                  </p>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {analysis.file_type}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <div className="flex items-center">
                <CodeBracketIcon className="h-5 w-5 text-gray-400 mr-2" />
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    File Hash
                  </p>
                  <p className="text-sm text-gray-900 dark:text-white font-mono truncate">
                    {analysis.file_hash}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Threat Intelligence Analysis */}
      {apiResults && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Threat Intelligence Analysis
          </h2>

          {/* API Status Summary */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              API Analysis Status
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* VirusTotal */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                    VirusTotal
                  </h4>
                  {getApiStatusIcon(apiResults.virusTotal?.status || "skipped")}
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getApiStatusColor(
                    apiResults.virusTotal?.status || "skipped"
                  )}`}
                >
                  {apiResults.virusTotal?.status || "skipped"}
                </span>
                {apiResults.virusTotal?.error && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {apiResults.virusTotal.error}
                  </p>
                )}
              </div>

              {/* PhishTank */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                    PhishTank
                  </h4>
                  {getApiStatusIcon(apiResults.phishTank?.status || "skipped")}
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getApiStatusColor(
                    apiResults.phishTank?.status || "skipped"
                  )}`}
                >
                  {apiResults.phishTank?.status || "skipped"}
                </span>
                {apiResults.phishTank?.error && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {apiResults.phishTank.error}
                  </p>
                )}
              </div>

              {/* OTX AlienVault */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                    OTX AlienVault
                  </h4>
                  {getApiStatusIcon(apiResults.otx?.status || "skipped")}
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getApiStatusColor(
                    apiResults.otx?.status || "skipped"
                  )}`}
                >
                  {apiResults.otx?.status || "skipped"}
                </span>
                {apiResults.otx?.error && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {apiResults.otx.error}
                  </p>
                )}
                {apiResults.otx &&
                  !apiResults.otx.error &&
                  apiResults.otx.domain && (
                    <div className="mt-2 space-y-1">
                      {apiResults.otx.domain.general?.pulse_info?.count && (
                        <p className="text-xs text-gray-600 dark:text-gray-300">
                          Pulses:{" "}
                          {apiResults.otx.domain.general.pulse_info.count}
                        </p>
                      )}
                      {apiResults.otx.domain.malware?.data?.length > 0 && (
                        <p className="text-xs text-gray-600 dark:text-gray-300">
                          Malware: {apiResults.otx.domain.malware.data.length}
                        </p>
                      )}
                    </div>
                  )}
              </div>
            </div>
          </div>

          {/* OTX Detailed Data */}
          {apiResults.otx && !apiResults.otx.error && (
            <div className="space-y-6">
              {/* Debug: Raw OTX Data */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  OTX Data Structure (Debug)
                </h3>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <pre className="text-xs text-gray-900 dark:text-white whitespace-pre-wrap overflow-x-auto">
                    {JSON.stringify(apiResults.otx, null, 2)}
                  </pre>
                </div>
              </div>
              {/* URL General Information */}
              {apiResults.otx.url && (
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
                          {apiResults.otx.url.indicator}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Domain
                        </p>
                        <p className="text-sm text-gray-900 dark:text-white font-medium">
                          {apiResults.otx.url.domain}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Hostname
                        </p>
                        <p className="text-sm text-gray-900 dark:text-white font-medium">
                          {apiResults.otx.url.hostname}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Threat Pulses
                        </p>
                        <p className="text-sm text-gray-900 dark:text-white font-medium">
                          {apiResults.otx.url.pulse_info?.count || 0}
                        </p>
                      </div>
                    </div>

                    {/* Validation Info */}
                    {apiResults.otx.url.validation &&
                      apiResults.otx.url.validation.length > 0 && (
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                            Validation
                          </p>
                          <div className="space-y-1">
                            {apiResults.otx.url.validation.map(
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

              {/* Domain General Information */}
              {apiResults.otx.domain?.general && (
                <GeneralData generalData={apiResults.otx.domain.general} />
              )}

              {/* WHOIS Data */}
              {apiResults.otx.domain?.whois && (
                <WhoisData whoisData={apiResults.otx.domain.whois} />
              )}

              {/* Malware Data */}
              {apiResults.otx.domain?.malware && (
                <MalwareData malwareData={apiResults.otx.domain.malware} />
              )}

              {/* Passive DNS Data */}
              {apiResults.otx.domain?.passive_dns && (
                <PassiveDNSData
                  passiveDnsData={apiResults.otx.domain.passive_dns}
                />
              )}

              {/* URL List Data */}
              {apiResults.otx.domain?.url_list && (
                <URLListData urlListData={apiResults.otx.domain.url_list} />
              )}

              {/* Pulse Data */}
              {apiResults.otx.domain?.general?.pulse_info?.pulses && (
                <PulseData
                  pulseData={apiResults.otx.domain.general.pulse_info}
                />
              )}
            </div>
          )}

          {/* VirusTotal Detailed Data */}
          {apiResults.virusTotal &&
            !apiResults.virusTotal.skipped &&
            apiResults.virusTotal.data && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-yellow-200 dark:border-yellow-700 p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                  <ShieldExclamationIcon className="h-6 w-6 text-yellow-500 mr-3" />
                  VirusTotal Analysis
                </h3>

                {apiResults.virusTotal.data.attributes && (
                  <div className="space-y-6">
                    {/* Detection Summary */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                        Detection Summary
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-red-600">
                            {apiResults.virusTotal.data.attributes
                              .last_analysis_stats?.malicious || 0}
                          </div>
                          <div className="text-gray-500 dark:text-gray-400">
                            Malicious
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-yellow-600">
                            {apiResults.virusTotal.data.attributes
                              .last_analysis_stats?.suspicious || 0}
                          </div>
                          <div className="text-gray-500 dark:text-gray-400">
                            Suspicious
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">
                            {apiResults.virusTotal.data.attributes
                              .last_analysis_stats?.harmless || 0}
                          </div>
                          <div className="text-gray-500 dark:text-gray-400">
                            Harmless
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-600">
                            {apiResults.virusTotal.data.attributes
                              .last_analysis_stats?.undetected || 0}
                          </div>
                          <div className="text-gray-500 dark:text-gray-400">
                            Undetected
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* File Information */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                        File Information
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500 dark:text-gray-400">
                            File Size
                          </p>
                          <p className="text-gray-900 dark:text-white font-medium">
                            {(
                              apiResults.virusTotal.data.attributes.size / 1024
                            ).toFixed(2)}{" "}
                            KB
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500 dark:text-gray-400">
                            File Type
                          </p>
                          <p className="text-gray-900 dark:text-white font-medium">
                            {apiResults.virusTotal.data.attributes
                              .type_description || "Unknown"}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500 dark:text-gray-400">
                            MD5
                          </p>
                          <p className="text-gray-900 dark:text-white font-mono text-xs">
                            {apiResults.virusTotal.data.attributes.md5}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500 dark:text-gray-400">
                            SHA1
                          </p>
                          <p className="text-gray-900 dark:text-white font-mono text-xs">
                            {apiResults.virusTotal.data.attributes.sha1}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Tags and Classification */}
                    {apiResults.virusTotal.data.attributes.tags &&
                      apiResults.virusTotal.data.attributes.tags.length > 0 && (
                        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                            Tags & Classification
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {apiResults.virusTotal.data.attributes.tags.map(
                              (tag, index) => (
                                <span
                                  key={index}
                                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200"
                                >
                                  {tag}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      )}

                    {/* Popular Threat Classification */}
                    {apiResults.virusTotal.data.attributes
                      .popular_threat_classification && (
                      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                          Threat Classification
                        </h4>
                        <div className="space-y-2">
                          {apiResults.virusTotal.data.attributes
                            .popular_threat_classification
                            .suggested_threat_label && (
                            <div>
                              <p className="text-gray-500 dark:text-gray-400 text-sm">
                                Suggested Label
                              </p>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200">
                                {
                                  apiResults.virusTotal.data.attributes
                                    .popular_threat_classification
                                    .suggested_threat_label
                                }
                              </span>
                            </div>
                          )}
                          {apiResults.virusTotal.data.attributes
                            .popular_threat_classification
                            .popular_threat_category && (
                            <div>
                              <p className="text-gray-500 dark:text-gray-400 text-sm">
                                Categories
                              </p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {apiResults.virusTotal.data.attributes.popular_threat_classification.popular_threat_category.map(
                                  (category, index) => (
                                    <span
                                      key={index}
                                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200"
                                    >
                                      {category.value} ({category.count})
                                    </span>
                                  )
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Sandbox Verdicts */}
                    {apiResults.virusTotal.data.attributes.sandbox_verdicts && (
                      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                          Sandbox Analysis
                        </h4>
                        <div className="space-y-2">
                          {Object.entries(
                            apiResults.virusTotal.data.attributes
                              .sandbox_verdicts
                          ).map(([sandbox, verdict]) => (
                            <div
                              key={sandbox}
                              className="flex items-center justify-between p-2 bg-white dark:bg-gray-600 rounded"
                            >
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                {sandbox}
                              </span>
                              <div className="flex items-center space-x-2">
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    verdict.category === "malicious"
                                      ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                                      : verdict.category === "suspicious"
                                      ? "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200"
                                      : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                                  }`}
                                >
                                  {verdict.category}
                                </span>
                                {verdict.confidence && (
                                  <span className="text-xs text-gray-500 dark:text-gray-400">
                                    {verdict.confidence}%
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* YARA Rules */}
                    {apiResults.virusTotal.data.attributes
                      .crowdsourced_yara_results &&
                      apiResults.virusTotal.data.attributes
                        .crowdsourced_yara_results.length > 0 && (
                        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                            YARA Rule Matches
                          </h4>
                          <div className="space-y-2">
                            {apiResults.virusTotal.data.attributes.crowdsourced_yara_results.map(
                              (rule, index) => (
                                <div
                                  key={index}
                                  className="p-3 bg-white dark:bg-gray-600 rounded"
                                >
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                                      {rule.rule_name}
                                    </span>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                      by {rule.author}
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-600 dark:text-gray-300">
                                    {rule.description}
                                  </p>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}

                    {/* Top Detections */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                        Top Antivirus Detections
                      </h4>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {Object.entries(
                          apiResults.virusTotal.data.attributes
                            .last_analysis_results || {}
                        )
                          .filter(
                            ([_, result]) => result.category === "malicious"
                          )
                          .slice(0, 10)
                          .map(([engine, result]) => (
                            <div
                              key={engine}
                              className="flex items-center justify-between p-2 bg-white dark:bg-gray-600 rounded"
                            >
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                {engine}
                              </span>
                              <div className="text-right">
                                <span className="text-xs font-medium text-red-600 dark:text-red-400">
                                  {result.result}
                                </span>
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  v{result.engine_version}
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

          {/* PhishTank Detailed Data */}
          {apiResults.phishTank && !apiResults.phishTank.skipped && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-red-200 dark:border-red-700 p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                <ExclamationTriangleIcon className="h-6 w-6 text-red-500 mr-3" />
                PhishTank Analysis
              </h3>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <pre className="text-sm text-gray-900 dark:text-white whitespace-pre-wrap overflow-x-auto">
                  {JSON.stringify(apiResults.phishTank, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}

      {/* File Analysis Results */}
      {analysis.static_analysis && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            File Analysis Results
          </h2>

          {/* Static Analysis */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
              <CodeBracketIcon className="h-6 w-6 text-blue-500 mr-3" />
              Static Analysis
            </h3>

            <div className="space-y-4">
              {/* File Information */}
              {analysis.static_analysis.file_info && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                    File Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Size</p>
                      <p className="text-gray-900 dark:text-white font-medium">
                        {(
                          analysis.static_analysis.file_info.size /
                          1024 /
                          1024
                        ).toFixed(2)}{" "}
                        MB
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">
                        Created
                      </p>
                      <p className="text-gray-900 dark:text-white font-medium">
                        {new Date(
                          analysis.static_analysis.file_info.created
                        ).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">
                        Modified
                      </p>
                      <p className="text-gray-900 dark:text-white font-medium">
                        {new Date(
                          analysis.static_analysis.file_info.modified
                        ).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">
                        Permissions
                      </p>
                      <p className="text-gray-900 dark:text-white font-medium font-mono">
                        {analysis.static_analysis.file_info.permissions}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Content Analysis */}
              {analysis.static_analysis.content_analysis && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                    Content Analysis
                  </h4>
                  <div className="space-y-3">
                    {analysis.static_analysis.content_analysis.metadata && (
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                          PDF Metadata
                        </p>
                        <div className="bg-white dark:bg-gray-600 rounded p-3">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                            {Object.entries(
                              analysis.static_analysis.content_analysis.metadata
                            ).map(([key, value]) => (
                              <div key={key} className="flex">
                                <span className="font-medium text-gray-600 dark:text-gray-300 w-32">
                                  {key}:
                                </span>
                                <span className="text-gray-900 dark:text-white truncate">
                                  {String(value)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">
                          Page Count
                        </p>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {analysis.static_analysis.content_analysis
                            .page_count || "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">
                          Has Forms
                        </p>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            analysis.static_analysis.content_analysis.has_forms
                              ? "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200"
                              : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                          }`}
                        >
                          {analysis.static_analysis.content_analysis.has_forms
                            ? "Yes"
                            : "No"}
                        </span>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">
                          Has Scripts
                        </p>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            analysis.static_analysis.content_analysis
                              .has_scripts
                              ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                              : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                          }`}
                        >
                          {analysis.static_analysis.content_analysis.has_scripts
                            ? "Yes"
                            : "No"}
                        </span>
                      </div>
                    </div>

                    {analysis.static_analysis.content_analysis
                      .suspicious_keywords &&
                      analysis.static_analysis.content_analysis
                        .suspicious_keywords.length > 0 && (
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                            Suspicious Keywords Found
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {analysis.static_analysis.content_analysis.suspicious_keywords.map(
                              (keyword, index) => (
                                <span
                                  key={index}
                                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                                >
                                  {keyword}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      )}

                    {analysis.static_analysis.content_analysis.text_content && (
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                          Text Content Preview
                        </p>
                        <div className="bg-white dark:bg-gray-600 rounded p-3 max-h-32 overflow-y-auto">
                          <p className="text-xs text-gray-900 dark:text-white whitespace-pre-wrap">
                            {analysis.static_analysis.content_analysis.text_content.substring(
                              0,
                              500
                            )}
                            {analysis.static_analysis.content_analysis
                              .text_content.length > 500 && "..."}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Security Indicators */}
              {analysis.static_analysis.security_indicators && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                    Security Indicators
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          Executable
                        </span>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            analysis.static_analysis.security_indicators
                              .is_executable
                              ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                              : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                          }`}
                        >
                          {analysis.static_analysis.security_indicators
                            .is_executable
                            ? "Yes"
                            : "No"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          Suspicious Size
                        </span>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            analysis.static_analysis.security_indicators
                              .size_suspicious
                              ? "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200"
                              : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                          }`}
                        >
                          {analysis.static_analysis.security_indicators
                            .size_suspicious
                            ? "Yes"
                            : "No"}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          Suspicious Encoding
                        </span>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            analysis.static_analysis.security_indicators
                              .encoding_suspicious
                              ? "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200"
                              : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                          }`}
                        >
                          {analysis.static_analysis.security_indicators
                            .encoding_suspicious
                            ? "Yes"
                            : "No"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          Suspicious Extensions
                        </span>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            analysis.static_analysis.security_indicators
                              .has_suspicious_extensions
                              ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                              : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                          }`}
                        >
                          {analysis.static_analysis.security_indicators
                            .has_suspicious_extensions
                            ? "Yes"
                            : "No"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Metadata Analysis */}
          {analysis.metadata_analysis && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                <DocumentIcon className="h-6 w-6 text-green-500 mr-3" />
                Metadata Analysis
              </h3>

              <div className="space-y-4">
                {/* File Attributes */}
                {analysis.metadata_analysis.file_attributes && (
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                      File Attributes
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Size</p>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {(
                            analysis.metadata_analysis.file_attributes.size /
                            1024 /
                            1024
                          ).toFixed(2)}{" "}
                          MB
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">
                          Created
                        </p>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {new Date(
                            analysis.metadata_analysis.file_attributes.created
                          ).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">
                          Accessed
                        </p>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {new Date(
                            analysis.metadata_analysis.file_attributes.accessed
                          ).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">
                          Modified
                        </p>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {new Date(
                            analysis.metadata_analysis.file_attributes.modified
                          ).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* File Permissions */}
                {analysis.metadata_analysis.file_permissions && (
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                      File Permissions
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">
                          User ID
                        </p>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {analysis.metadata_analysis.file_permissions.uid}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">
                          Group ID
                        </p>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {analysis.metadata_analysis.file_permissions.gid}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Mode</p>
                        <p className="text-gray-900 dark:text-white font-medium font-mono">
                          {analysis.metadata_analysis.file_permissions.mode}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* File Type Detection */}
                {analysis.metadata_analysis.file_type_detection && (
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                      File Type Detection
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">
                          Extension
                        </p>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {
                            analysis.metadata_analysis.file_type_detection
                              .extension
                          }
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">
                          MIME Type
                        </p>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {
                            analysis.metadata_analysis.file_type_detection
                              .mime_type
                          }
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">
                          Hidden File
                        </p>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            analysis.metadata_analysis.file_type_detection
                              .is_hidden
                              ? "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200"
                              : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                          }`}
                        >
                          {analysis.metadata_analysis.file_type_detection
                            .is_hidden
                            ? "Yes"
                            : "No"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Dynamic Analysis */}
          {analysis.dynamic_analysis && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                <CpuChipIcon className="h-6 w-6 text-purple-500 mr-3" />
                Dynamic Analysis
              </h3>

              <div className="space-y-4">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">
                        Sandbox Status
                      </p>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          analysis.dynamic_analysis.sandbox_status ===
                          "Completed"
                            ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                            : analysis.dynamic_analysis.sandbox_status ===
                              "Failed"
                            ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                            : "bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200"
                        }`}
                      >
                        {analysis.dynamic_analysis.sandbox_status}
                      </span>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">
                        Network Activity
                      </p>
                      <p className="text-gray-900 dark:text-white font-medium">
                        {analysis.dynamic_analysis.network_activity}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">
                        Execution Behavior
                      </p>
                      <p className="text-gray-900 dark:text-white font-medium">
                        {analysis.dynamic_analysis.execution_behavior}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">
                        File System Changes
                      </p>
                      <p className="text-gray-900 dark:text-white font-medium">
                        {analysis.dynamic_analysis.file_system_changes}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sandbox Analysis Results */}
      {sandboxResults && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Sandbox Analysis Results
          </h2>

          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Dynamic Analysis
              </h3>
              {getApiStatusIcon(sandboxResults.status || "failed")}
            </div>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getApiStatusColor(
                sandboxResults.status || "failed"
              )}`}
            >
              {sandboxResults.status || "failed"}
            </span>

            {sandboxResults.findings && sandboxResults.findings.length > 0 && (
              <div className="mt-4 space-y-2">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                  Findings:
                </h4>
                {sandboxResults.findings.map((finding, index) => (
                  <div
                    key={index}
                    className="flex items-start space-x-2 p-2 bg-white dark:bg-gray-600 rounded"
                  >
                    <ExclamationTriangleIcon className="h-4 w-4 text-warning-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-gray-900 dark:text-white">
                        {finding.type}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-300">
                        {finding.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {sandboxResults.error && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Error: {sandboxResults.error}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Evidence and Findings */}
      {analysis.evidence && analysis.evidence.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Evidence & Findings
          </h2>
          <div className="space-y-3">
            {analysis.evidence.map((evidence, index) => (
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

      {/* Threat Assessment Details */}
      {analysis.threat_assessment && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Threat Assessment Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Threat Score
                </p>
                <div className="flex items-center mt-1">
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-3 mr-2">
                    <div
                      className="bg-red-600 h-3 rounded-full"
                      style={{
                        width: `${
                          analysis.threat_assessment.threatScore || 0
                        }%`,
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {analysis.threat_assessment.threatScore || 0}/100
                  </span>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Threat Types
                </p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {analysis.threat_assessment.threatTypes &&
                  analysis.threat_assessment.threatTypes.length > 0 ? (
                    analysis.threat_assessment.threatTypes.map(
                      (type, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                        >
                          {type}
                        </span>
                      )
                    )
                  ) : (
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      No specific threat types identified
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Confidence Score
                </p>
                <div className="flex items-center mt-1">
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-3 mr-2">
                    <div
                      className="bg-blue-600 h-3 rounded-full"
                      style={{
                        width: `${
                          analysis.threat_assessment.confidenceScore || 0
                        }%`,
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {analysis.threat_assessment.confidenceScore || 0}%
                  </span>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Assessment Summary
                </p>
                <p className="text-sm text-gray-900 dark:text-white mt-1">
                  {analysis.threat_assessment.summary ||
                    "No assessment summary available"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Security Recommendations */}
      {analysis.recommendations && analysis.recommendations.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Security Recommendations
          </h2>
          <div className="space-y-3">
            {analysis.recommendations.map((recommendation, index) => (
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

      {/* OWASP Mapping */}
      {analysis.owasp_mapping && analysis.owasp_mapping.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            OWASP Top 10 Mapping
          </h2>
          <div className="space-y-3">
            {analysis.owasp_mapping.map((mapping, index) => (
              <div
                key={index}
                className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                  {mapping.category}
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                  {mapping.description}
                </p>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    mapping.relevance === "High"
                      ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                      : mapping.relevance === "Medium"
                      ? "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200"
                      : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                  }`}
                >
                  {mapping.relevance} Relevance
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analysis Metadata */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Analysis Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500 dark:text-gray-400">Analysis ID</p>
            <p className="text-gray-900 dark:text-white font-medium">
              {analysis.id}
            </p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400">Created</p>
            <p className="text-gray-900 dark:text-white font-medium">
              {new Date(analysis.created_at).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400">Updated</p>
            <p className="text-gray-900 dark:text-white font-medium">
              {new Date(analysis.updated_at).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400">User ID</p>
            <p className="text-gray-900 dark:text-white font-medium">
              {analysis.user_id}
            </p>
          </div>
          {analysis.user && (
            <>
              <div>
                <p className="text-gray-500 dark:text-gray-400">User</p>
                <p className="text-gray-900 dark:text-white font-medium">
                  {analysis.user.username || analysis.user.email}
                </p>
              </div>
              <div>
                <p className="text-gray-500 dark:text-gray-400">User Email</p>
                <p className="text-gray-900 dark:text-white font-medium">
                  {analysis.user.email}
                </p>
              </div>
            </>
          )}
          {analysis.report && (
            <>
              <div>
                <p className="text-gray-500 dark:text-gray-400">Report ID</p>
                <p className="text-gray-900 dark:text-white font-medium">
                  {analysis.report.id}
                </p>
              </div>
              <div>
                <p className="text-gray-500 dark:text-gray-400">Report Type</p>
                <p className="text-gray-900 dark:text-white font-medium">
                  {analysis.report.report_type}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalysisResults;
