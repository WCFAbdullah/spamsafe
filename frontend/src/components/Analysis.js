import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { analysisAPI } from "../services/api";
import {
  MagnifyingGlassIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  DocumentTextIcon,
  ArrowPathIcon,
  EyeIcon,
  DocumentArrowUpIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

const Analysis = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [analysisHistory, setAnalysisHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [supportedTypes, setSupportedTypes] = useState([]);

  useEffect(() => {
    fetchAnalysisHistory();
    fetchSupportedTypes();
  }, []);

  const fetchAnalysisHistory = async () => {
    try {
      setHistoryLoading(true);
      const response = await analysisAPI.getHistory({ page: 1, limit: 20 });
      // The API returns { success: true, data: { analyses: [...], total: 1, page: 1, totalPages: 1 } }
      setAnalysisHistory(
        response.data.data?.analyses || response.data.analyses || []
      );
    } catch (error) {
      console.error("Failed to fetch analysis history:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchSupportedTypes = async () => {
    try {
      const response = await analysisAPI.getSupportedTypes();
      // The API returns { success: true, data: [...] }
      setSupportedTypes(response.data.data || []);
    } catch (error) {
      console.error("Failed to fetch supported types:", error);
      setSupportedTypes([]); // Set empty array as fallback
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Please select a file to analyze");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await analysisAPI.analyzeFile(formData);

      if (response.data.cached) {
        setSuccess("Analysis found in cache!");
      } else {
        setSuccess("Analysis started successfully!");
      }

      // Refresh history
      await fetchAnalysisHistory();

      // Clear form
      setSelectedFile(null);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to start analysis");
    } finally {
      setLoading(false);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setError("");
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileIcon = (fileType) => {
    if (fileType.includes("pdf")) {
      return "📄";
    } else if (fileType.includes("word") || fileType.includes("document")) {
      return "📝";
    } else if (fileType.includes("excel") || fileType.includes("spreadsheet")) {
      return "📊";
    } else if (fileType.includes("text")) {
      return "📄";
    } else if (fileType.includes("html")) {
      return "🌐";
    } else {
      return "📁";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Completed":
        return <CheckCircleIcon className="h-5 w-5 text-success-600" />;
      case "Processing":
        return <ClockIcon className="h-5 w-5 text-primary-600" />;
      case "Failed":
        return <XCircleIcon className="h-5 w-5 text-danger-600" />;
      default:
        return <ClockIcon className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "text-success-600 bg-success-100";
      case "Processing":
        return "text-primary-600 bg-primary-100";
      case "Failed":
        return "text-danger-600 bg-danger-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getThreatTypeColor = (threatType) => {
    switch (threatType) {
      case "High Risk":
        return "text-danger-600 bg-danger-100";
      case "Suspicious":
        return "text-warning-600 bg-warning-100";
      case "Moderate Risk":
        return "text-warning-600 bg-warning-100";
      case "Low Risk":
        return "text-success-600 bg-success-100";
      default:
        return "text-success-600 bg-success-100";
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "Critical":
        return "text-red-600 bg-red-100";
      case "High":
        return "text-orange-600 bg-orange-100";
      case "Medium":
        return "text-yellow-600 bg-yellow-100";
      case "Low":
        return "text-green-600 bg-green-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          File Analysis
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Analyze suspicious files and documents for threats and security risks.
          Upload PDFs, Word documents, text files, and more for comprehensive
          analysis.
        </p>
      </div>

      {/* Analysis Form */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          New Analysis
        </h2>

        {error && (
          <div className="mb-4 rounded-md bg-danger-50 dark:bg-danger-900/20 p-4">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-danger-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-danger-800 dark:text-danger-200">
                  {error}
                </h3>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-md bg-success-50 dark:bg-success-900/20 p-4">
            <div className="flex">
              <CheckCircleIcon className="h-5 w-5 text-success-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-success-800 dark:text-success-200">
                  {success}
                </h3>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* File Upload Area */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select File to Analyze *
            </label>

            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-200 ${
                dragActive
                  ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                  : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              {selectedFile ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-center space-x-3">
                    <span className="text-2xl">
                      {getFileIcon(selectedFile.type)}
                    </span>
                    <div className="text-left">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatFileSize(selectedFile.size)} •{" "}
                        {selectedFile.type}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={removeFile}
                      className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <DocumentArrowUpIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-medium text-primary-600 dark:text-primary-400">
                        Click to upload
                      </span>{" "}
                      or drag and drop
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      PDF, Word, Excel, Text files up to 50MB
                    </p>
                  </div>
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.html,.rtf,.xml,.json,.csv"
                    className="hidden"
                    id="file-upload"
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    Choose File
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Supported File Types */}
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              Supported file types:
            </p>
            <div className="flex flex-wrap gap-2">
              {Array.isArray(supportedTypes) &&
                supportedTypes.slice(0, 8).map((type, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                  >
                    {type.extension}
                  </span>
                ))}
              {Array.isArray(supportedTypes) && supportedTypes.length > 8 && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                  +{supportedTypes.length - 8} more
                </span>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !selectedFile}
              className="btn-primary flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <MagnifyingGlassIcon className="h-4 w-4 mr-2" />
                  Start Analysis
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Analysis History */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors duration-200 p-6">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white">
            Analysis History
          </h2>
          <button
            onClick={fetchAnalysisHistory}
            disabled={historyLoading}
            className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium flex items-center"
          >
            <ArrowPathIcon
              className={`h-4 w-4 mr-1 ${historyLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        <div className="overflow-hidden">
          {historyLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="loading-spinner"></div>
            </div>
          ) : analysisHistory.length > 0 ? (
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {analysisHistory.map((analysis) => (
                <li key={analysis.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          {getStatusIcon(analysis.status)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <span className="text-lg">
                              {getFileIcon(analysis.file_type)}
                            </span>
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {analysis.original_filename || analysis.file_name}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2 mt-1">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                                analysis.status
                              )}`}
                            >
                              {analysis.status}
                            </span>
                            {analysis.threat_type &&
                              analysis.threat_type !== "Clean" && (
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getThreatTypeColor(
                                    analysis.threat_type
                                  )}`}
                                >
                                  {analysis.threat_type}
                                </span>
                              )}
                            {analysis.severity && (
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(
                                  analysis.severity
                                )}`}
                              >
                                {analysis.severity}
                              </span>
                            )}
                            {analysis.confidence_score && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                                {analysis.confidence_score}% confidence
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {new Date(analysis.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {analysis.status === "Completed" && (
                        <Link
                          to={`/analysis/results/${analysis.id}`}
                          className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium flex items-center"
                        >
                          <EyeIcon className="h-4 w-4 mr-1" />
                          View Results
                        </Link>
                      )}
                      {analysis.status === "Processing" && (
                        <button
                          onClick={() => fetchAnalysisHistory()}
                          className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium flex items-center"
                        >
                          <ArrowPathIcon className="h-4 w-4 mr-1" />
                          Check Status
                        </button>
                      )}
                      {analysis.report && (
                        <Link
                          to={`/reports/${analysis.report.id}`}
                          className="text-gray-600 hover:text-gray-500 dark:text-gray-400 dark:hover:text-gray-300 text-sm font-medium flex items-center"
                        >
                          <DocumentTextIcon className="h-4 w-4 mr-1" />
                          Report
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-6 py-8 text-center">
              <DocumentArrowUpIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                No analyses yet
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Upload your first file above to see results here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analysis;
