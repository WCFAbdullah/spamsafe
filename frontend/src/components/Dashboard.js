import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { analysisAPI } from "../services/api";
import {
  MagnifyingGlassIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar, Doughnut, Pie } from "react-chartjs-2";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = () => {
  const { user } = useAuth();
  const { isDarkMode } = useTheme();
  const [stats, setStats] = useState(null);
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsResponse, historyResponse, analyticsResponse] =
          await Promise.all([
            analysisAPI.getStats({ period: 30 }),
            analysisAPI.getHistory({ page: 1, limit: 5 }),
            analysisAPI.getAnalytics({ period: 30 }),
          ]);

        setStats(statsResponse.data);
        // The API returns { success: true, data: { analyses: [...], total: 1, page: 1, totalPages: 1 } }
        setRecentAnalyses(
          historyResponse.data.data?.analyses ||
            historyResponse.data.analyses ||
            []
        );
        setAnalyticsData(analyticsResponse.data);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        // Set mock data for demonstration
        setAnalyticsData(getMockAnalyticsData());
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Mock analytics data for demonstration
  const getMockAnalyticsData = () => ({
    dailyAnalyses: {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      datasets: [
        {
          label: "Analyses",
          data: [12, 19, 15, 25, 22, 18, 30],
          borderColor: "rgb(59, 130, 246)",
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          fill: true,
          tension: 0.4,
        },
      ],
    },
    threatTypes: {
      labels: ["Phishing", "Malware", "Multi-Threat", "Suspicious", "Clean"],
      datasets: [
        {
          data: [35, 25, 15, 20, 5],
          backgroundColor: [
            "#ef4444",
            "#f59e0b",
            "#dc2626",
            "#f97316",
            "#10b981",
          ],
          borderWidth: 2,
          borderColor: "#ffffff",
        },
      ],
    },
    statusDistribution: {
      labels: ["Completed", "Processing", "Failed"],
      datasets: [
        {
          data: [75, 15, 10],
          backgroundColor: ["#10b981", "#3b82f6", "#ef4444"],
          borderWidth: 2,
          borderColor: "#ffffff",
        },
      ],
    },
    monthlyTrend: {
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      datasets: [
        {
          label: "Total Analyses",
          data: [65, 78, 90, 85, 95, 120],
          backgroundColor: "rgba(59, 130, 246, 0.8)",
          borderColor: "rgb(59, 130, 246)",
          borderWidth: 2,
        },
        {
          label: "Threats Detected",
          data: [15, 22, 28, 25, 30, 35],
          backgroundColor: "rgba(239, 68, 68, 0.8)",
          borderColor: "rgb(239, 68, 68)",
          borderWidth: 2,
        },
      ],
    },
    topThreatSources: [
      { domain: "example-phishing.com", count: 45, type: "Phishing" },
      { domain: "malware-site.net", count: 32, type: "Malware" },
      { domain: "suspicious-url.org", count: 28, type: "Suspicious" },
      { domain: "multi-threat.io", count: 22, type: "Multi-Threat" },
      { domain: "fake-login.com", count: 18, type: "Phishing" },
    ],
    performanceMetrics: {
      averageResponseTime: 2.3,
      successRate: 94.5,
      threatDetectionRate: 78.2,
      falsePositiveRate: 2.1,
    },
  });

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
      case "Phishing":
        return "text-danger-600 bg-danger-100";
      case "Malware":
        return "text-warning-600 bg-warning-100";
      case "Multi-Threat":
        return "text-danger-600 bg-danger-100";
      case "Suspicious":
        return "text-warning-600 bg-warning-100";
      default:
        return "text-success-600 bg-success-100";
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          padding: 20,
          color: isDarkMode ? "#d1d5db" : "#374151",
        },
      },
      tooltip: {
        backgroundColor: isDarkMode
          ? "rgba(31, 41, 55, 0.95)"
          : "rgba(0, 0, 0, 0.8)",
        titleColor: "#ffffff",
        bodyColor: "#ffffff",
        borderColor: isDarkMode ? "#4b5563" : "#e5e7eb",
        borderWidth: 1,
      },
    },
  };

  const lineChartOptions = {
    ...chartOptions,
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: isDarkMode ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
        },
        ticks: {
          color: isDarkMode ? "#d1d5db" : "#374151",
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: isDarkMode ? "#d1d5db" : "#374151",
        },
      },
    },
    plugins: {
      ...chartOptions.plugins,
      title: {
        display: true,
        text: "Daily Analysis Activity",
        font: {
          size: 16,
          weight: "bold",
        },
        color: isDarkMode ? "#ffffff" : "#111827",
      },
    },
  };

  const barChartOptions = {
    ...chartOptions,
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: isDarkMode ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
        },
        ticks: {
          color: isDarkMode ? "#d1d5db" : "#374151",
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: isDarkMode ? "#d1d5db" : "#374151",
        },
      },
    },
    plugins: {
      ...chartOptions.plugins,
      title: {
        display: true,
        text: "Monthly Analysis Trends",
        font: {
          size: 16,
          weight: "bold",
        },
        color: isDarkMode ? "#ffffff" : "#111827",
      },
    },
  };

  const tabs = [
    { id: "overview", name: "Overview", icon: ChartBarIcon },
    { id: "analytics", name: "Analytics", icon: ArrowTrendingUpIcon },
    { id: "threats", name: "Threat Analysis", icon: ShieldCheckIcon },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user?.username}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Here's what's happening with your security analysis today.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/analysis"
          className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <MagnifyingGlassIcon className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                New Analysis
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Analyze a suspicious URL
              </p>
            </div>
          </div>
        </Link>

        <Link
          to="/reports"
          className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DocumentTextIcon className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                View Reports
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Check analysis results
              </p>
            </div>
          </div>
        </Link>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ArrowTrendingUpIcon className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Analytics
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                View detailed insights
              </p>
            </div>
          </div>
        </div>

        <Link
          to="/profile"
          className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircleIcon className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Profile
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Manage your account
              </p>
            </div>
          </div>
        </Link>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <MagnifyingGlassIcon className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Total Analyses
                </p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {stats.statistics.total_analyses || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ExclamationTriangleIcon className="h-6 w-6 text-danger-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Threats Detected
                </p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {(stats.statistics.phishing_detected || 0) +
                    (stats.statistics.malware_detected || 0) +
                    (stats.statistics.multi_threat_detected || 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircleIcon className="h-6 w-6 text-success-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Success Rate
                </p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {analyticsData?.performanceMetrics?.successRate || 94.5}%
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClockIcon className="h-6 w-6 text-warning-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Avg Response
                </p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {analyticsData?.performanceMetrics?.averageResponseTime ||
                    2.3}
                  s
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Dashboard */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors duration-200">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                  activeTab === tab.id
                    ? "border-primary-500 text-primary-600 dark:text-primary-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-600"
                }`}
              >
                <tab.icon className="h-4 w-4 mr-2" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Daily Activity Chart */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6 transition-colors duration-200">
                <div className="h-80">
                  {analyticsData?.dailyAnalyses && (
                    <Line
                      data={analyticsData.dailyAnalyses}
                      options={lineChartOptions}
                    />
                  )}
                </div>
              </div>

              {/* Status and Threat Distribution */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6 transition-colors duration-200">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                    Analysis Status
                  </h3>
                  <div className="h-64">
                    {analyticsData?.statusDistribution && (
                      <Doughnut
                        data={analyticsData.statusDistribution}
                        options={chartOptions}
                      />
                    )}
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6 transition-colors duration-200">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                    Threat Types
                  </h3>
                  <div className="h-64">
                    {analyticsData?.threatTypes && (
                      <Pie
                        data={analyticsData.threatTypes}
                        options={chartOptions}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === "analytics" && (
            <div className="space-y-6">
              {/* Monthly Trends */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6 transition-colors duration-200">
                <div className="h-80">
                  {analyticsData?.monthlyTrend && (
                    <Bar
                      data={analyticsData.monthlyTrend}
                      options={barChartOptions}
                    />
                  )}
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <ArrowTrendingUpIcon className="h-8 w-8" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium opacity-90">
                        Success Rate
                      </p>
                      <p className="text-2xl font-bold">
                        {analyticsData?.performanceMetrics?.successRate || 94.5}
                        %
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <ShieldCheckIcon className="h-8 w-8" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium opacity-90">
                        Threat Detection
                      </p>
                      <p className="text-2xl font-bold">
                        {analyticsData?.performanceMetrics
                          ?.threatDetectionRate || 78.2}
                        %
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg p-6 text-white">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <ClockIcon className="h-8 w-8" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium opacity-90">
                        Avg Response
                      </p>
                      <p className="text-2xl font-bold">
                        {analyticsData?.performanceMetrics
                          ?.averageResponseTime || 2.3}
                        s
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-lg p-6 text-white">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <ExclamationTriangleIcon className="h-8 w-8" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium opacity-90">
                        False Positives
                      </p>
                      <p className="text-2xl font-bold">
                        {analyticsData?.performanceMetrics?.falsePositiveRate ||
                          2.1}
                        %
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Threat Analysis Tab */}
          {activeTab === "threats" && (
            <div className="space-y-6">
              {/* Top Threat Sources */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Top Threat Sources
                </h3>
                <div className="space-y-3">
                  {analyticsData?.topThreatSources?.map((source, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          <GlobeAltIcon className="h-5 w-5 text-gray-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {source.domain}
                          </p>
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getThreatTypeColor(
                              source.type
                            )}`}
                          >
                            {source.type}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">
                          {source.count}
                        </p>
                        <p className="text-xs text-gray-500">detections</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Threat Timeline */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Recent Threat Activity
                </h3>
                <div className="space-y-4">
                  {recentAnalyses
                    .filter(
                      (analysis) =>
                        analysis.threat_type && analysis.threat_type !== "Clean"
                    )
                    .slice(0, 5)
                    .map((analysis) => (
                      <div
                        key={analysis.id}
                        className="flex items-center space-x-3 p-3 bg-white rounded-lg border border-gray-200"
                      >
                        <div className="flex-shrink-0">
                          <CalendarIcon className="h-5 w-5 text-gray-400" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {analysis.url}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getThreatTypeColor(
                                analysis.threat_type
                              )}`}
                            >
                              {analysis.threat_type}
                            </span>
                            <span className="text-xs text-gray-500">
                              {new Date(
                                analysis.created_at
                              ).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">
                            {analysis.confidence_score || 85}%
                          </p>
                          <p className="text-xs text-gray-500">confidence</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Analyses */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors duration-200">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Recent Analyses
          </h3>
        </div>
        <div className="overflow-hidden">
          {recentAnalyses.length > 0 ? (
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {recentAnalyses.map((analysis) => (
                <li key={analysis.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {analysis.url}
                        </p>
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
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {new Date(analysis.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Link
                        to={`/analysis/results/${analysis.id}`}
                        className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-6 py-8 text-center">
              <MagnifyingGlassIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                No analyses yet
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Get started by analyzing your first URL.
              </p>
              <div className="mt-6">
                <Link to="/analysis" className="btn-primary">
                  Start Analysis
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
