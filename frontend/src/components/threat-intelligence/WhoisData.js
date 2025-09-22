import React from 'react';
import DataTable from './DataTable';
import { GlobeAltIcon } from '@heroicons/react/24/outline';

const WhoisData = ({ whoisData }) => {
  if (!whoisData || !whoisData.data || whoisData.data.length === 0) {
    return (
      <DataTable
        title="WHOIS Information"
        data={[]}
        columns={[]}
        emptyMessage="No WHOIS data available"
        icon={GlobeAltIcon}
        iconColor="text-green-500"
        borderColor="border-green-200 dark:border-green-700"
      />
    );
  }

  const columns = [
    {
      key: 'name',
      label: 'Field Name',
      render: (value, item) => (
        <span className="font-medium text-gray-900 dark:text-white">
          {item.name || value || 'N/A'}
        </span>
      )
    },
    {
      key: 'value',
      label: 'Value',
      render: (value) => {
        if (typeof value === 'object' && value !== null) {
          return (
            <div className="text-gray-700 dark:text-gray-300">
              <pre className="text-xs whitespace-pre-wrap">
                {JSON.stringify(value, null, 2)}
              </pre>
            </div>
          );
        }
        return (
          <span className="text-gray-700 dark:text-gray-300">
            {String(value || 'N/A')}
          </span>
        );
      }
    },
    {
      key: 'key',
      label: 'Key',
      render: (value) => (
        <span className="text-gray-600 dark:text-gray-400 text-sm">
          {value || 'N/A'}
        </span>
      )
    }
  ];

  return (
    <DataTable
      title="WHOIS Information"
      data={whoisData.data}
      columns={columns}
      emptyMessage="No WHOIS data available"
      icon={GlobeAltIcon}
      iconColor="text-green-500"
      borderColor="border-green-200 dark:border-green-700"
    />
  );
};

export default WhoisData; 