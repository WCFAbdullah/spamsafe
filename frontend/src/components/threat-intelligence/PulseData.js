import React from "react";
import DataTable from "./DataTable";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";

const PulseData = ({ pulseData }) => {
  if (!pulseData || !pulseData.pulses || pulseData.pulses.length === 0) {
    return (
      <DataTable
        title="Threat Pulses"
        data={[]}
        columns={[]}
        emptyMessage="No threat pulses found"
        icon={ExclamationTriangleIcon}
        iconColor="text-orange-500"
        borderColor="border-orange-200 dark:border-orange-700"
      />
    );
  }

  const columns = [
    {
      key: "name",
      label: "Pulse Name",
      render: (value) => {
        if (typeof value === "object" && value !== null) {
          return (
            <span className="text-gray-500 dark:text-gray-400">[Object]</span>
          );
        }
        return (
          <span className="font-medium text-gray-900 dark:text-white">
            {value || "N/A"}
          </span>
        );
      },
    },
    {
      key: "description",
      label: "Description",
      render: (value) => {
        if (typeof value === "object" && value !== null) {
          return (
            <span className="text-gray-500 dark:text-gray-400">[Object]</span>
          );
        }
        return (
          <span className="text-gray-700 dark:text-gray-300 text-sm">
            {value
              ? value.length > 50
                ? `${value.substring(0, 50)}...`
                : value
              : "N/A"}
          </span>
        );
      },
    },
    {
      key: "author_name",
      label: "Author",
      render: (value) => {
        if (typeof value === "object" && value !== null) {
          return (
            <span className="text-gray-500 dark:text-gray-400">[Object]</span>
          );
        }
        return (
          <span className="text-gray-600 dark:text-gray-400">
            {value || "Anonymous"}
          </span>
        );
      },
    },
    {
      key: "created",
      label: "Created",
      render: (value) => {
        if (typeof value === "object" && value !== null) {
          return (
            <span className="text-gray-500 dark:text-gray-400">[Object]</span>
          );
        }
        return (
          <span className="text-gray-600 dark:text-gray-400">
            {value ? new Date(value).toLocaleDateString() : "N/A"}
          </span>
        );
      },
    },
    {
      key: "tags",
      label: "Tags",
      render: (value) => {
        if (!value || value.length === 0) return "N/A";
        return (
          <div className="flex flex-wrap gap-1">
            {value.slice(0, 2).map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200"
              >
                {tag}
              </span>
            ))}
            {value.length > 2 && (
              <span className="text-xs text-gray-500 dark:text-gray-400">
                +{value.length - 2}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "indicators_count",
      label: "Indicators",
      render: (value) => {
        if (typeof value === "object" && value !== null) {
          return (
            <span className="text-gray-500 dark:text-gray-400">[Object]</span>
          );
        }
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
            {value || 0}
          </span>
        );
      },
    },
  ];

  return (
    <DataTable
      title="Threat Pulses"
      data={pulseData.pulses}
      columns={columns}
      emptyMessage="No threat pulses found"
      icon={ExclamationTriangleIcon}
      iconColor="text-orange-500"
      borderColor="border-orange-200 dark:border-orange-700"
    />
  );
};

export default PulseData;
