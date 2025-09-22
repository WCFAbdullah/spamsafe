import React from 'react';
import DataTable from './DataTable';
import { FingerPrintIcon } from '@heroicons/react/24/outline';

const PassiveDNSData = ({ passiveDnsData }) => {
  if (!passiveDnsData || !passiveDnsData.passive_dns || passiveDnsData.passive_dns.length === 0) {
    return (
      <DataTable
        title="Passive DNS Records"
        data={[]}
        columns={[]}
        emptyMessage="No passive DNS records found"
        icon={FingerPrintIcon}
        iconColor="text-purple-500"
        borderColor="border-purple-200 dark:border-purple-700"
      />
    );
  }

  const columns = [
    {
      key: 'hostname',
      label: 'Hostname',
      render: (value) => {
        if (typeof value === 'object' && value !== null) {
          return (
            <span className="text-gray-500 dark:text-gray-400">
              [Object]
            </span>
          );
        }
        return (
          <span className="font-medium text-gray-900 dark:text-white">
            {value || 'N/A'}
          </span>
        );
      }
    },
    {
      key: 'address',
      label: 'IP Address',
      render: (value) => {
        if (typeof value === 'object' && value !== null) {
          return (
            <span className="text-gray-500 dark:text-gray-400">
              [Object]
            </span>
          );
        }
        return (
          <span className="font-mono text-sm text-gray-700 dark:text-gray-300">
            {value || 'N/A'}
          </span>
        );
      }
    },
    {
      key: 'record_type',
      label: 'Record Type',
      render: (value) => {
        if (typeof value === 'object' && value !== null) {
          return (
            <span className="text-gray-500 dark:text-gray-400">
              [Object]
            </span>
          );
        }
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200">
            {value || 'A'}
          </span>
        );
      }
    },
    {
      key: 'first',
      label: 'First Seen',
      render: (value) => (
        <span className="text-gray-600 dark:text-gray-400">
          {value ? new Date(value).toLocaleDateString() : 'N/A'}
        </span>
      )
    },
    {
      key: 'last',
      label: 'Last Seen',
      render: (value) => (
        <span className="text-gray-600 dark:text-gray-400">
          {value ? new Date(value).toLocaleDateString() : 'N/A'}
        </span>
      )
    },
    {
      key: 'asn',
      label: 'ASN',
      render: (value) => (
        <span className="text-gray-600 dark:text-gray-400">
          {value || 'N/A'}
        </span>
      )
    },
    {
      key: 'flag_title',
      label: 'Country',
      render: (value) => (
        <span className="text-gray-600 dark:text-gray-400">
          {value || 'N/A'}
        </span>
      )
    }
  ];

  return (
    <DataTable
      title="Passive DNS Records"
      data={passiveDnsData.passive_dns}
      columns={columns}
      emptyMessage="No passive DNS records found"
      icon={FingerPrintIcon}
      iconColor="text-purple-500"
      borderColor="border-purple-200 dark:border-purple-700"
    />
  );
};

export default PassiveDNSData; 