import React from "react";
import DataTable from "./DataTable";
import { GlobeAltIcon } from "@heroicons/react/24/outline";

const URLListData = ({ urlListData }) => {
  // Handle different possible data structures
  let urlList = [];
  if (urlListData) {
    if (Array.isArray(urlListData.url_list)) {
      urlList = urlListData.url_list;
    } else if (Array.isArray(urlListData)) {
      urlList = urlListData;
    }
  }

  if (!urlList || urlList.length === 0) {
    return (
      <DataTable
        title="URL List"
        data={[]}
        columns={[]}
        emptyMessage="No URLs found"
        icon={GlobeAltIcon}
        iconColor="text-blue-500"
        borderColor="border-blue-200 dark:border-blue-700"
      />
    );
  }

  const columns = [
    {
      key: "url",
      label: "URL",
      render: (value) => {
        if (typeof value === "object" && value !== null) {
          return (
            <span className="text-gray-500 dark:text-gray-400">[Object]</span>
          );
        }
        return (
          <span className="font-mono text-sm text-gray-900 dark:text-white break-all">
            {value || "N/A"}
          </span>
        );
      },
    },
    {
      key: "domain",
      label: "Domain",
      render: (value) => {
        if (typeof value === "object" && value !== null) {
          return (
            <span className="text-gray-500 dark:text-gray-400">[Object]</span>
          );
        }
        return (
          <span className="text-gray-700 dark:text-gray-300">
            {value || "N/A"}
          </span>
        );
      },
    },
    {
      key: "hostname",
      label: "Hostname",
      render: (value) => {
        if (typeof value === "object" && value !== null) {
          return (
            <span className="text-gray-500 dark:text-gray-400">[Object]</span>
          );
        }
        return (
          <span className="text-gray-600 dark:text-gray-400">
            {value || "N/A"}
          </span>
        );
      },
    },
    {
      key: "date",
      label: "Date",
      render: (value) => (
        <span className="text-gray-600 dark:text-gray-400">
          {value ? new Date(value).toLocaleDateString() : "N/A"}
        </span>
      ),
    },
    {
      key: "encoded",
      label: "Encoded",
      render: (value) => (
        <span className="font-mono text-xs text-gray-500 dark:text-gray-500">
          {value ? `${value.substring(0, 20)}...` : "N/A"}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      title="URL List"
      data={urlList}
      columns={columns}
      emptyMessage="No URLs found"
      icon={GlobeAltIcon}
      iconColor="text-blue-500"
      borderColor="border-blue-200 dark:border-blue-700"
    />
  );
};

export default URLListData;
