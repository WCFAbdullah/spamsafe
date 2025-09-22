# Threat Intelligence Components

This document describes the comprehensive reusable components created for displaying threat intelligence data in a structured and user-friendly format.

## Overview

The threat intelligence components provide a modular, reusable system for displaying various types of security data including WHOIS information, malware samples, passive DNS records, URL lists, threat pulses, and general domain information.

## Components

### 1. DataTable (Base Component)

**Location**: `frontend/src/components/threat-intelligence/DataTable.js`

A reusable table component with modal functionality for displaying detailed data.

**Features**:
- Responsive table layout
- Modal popup for detailed item inspection
- Customizable columns with render functions
- Empty state handling
- Dark mode support
- Icon customization

**Props**:
- `title`: Table title
- `data`: Array of data objects
- `columns`: Array of column definitions
- `emptyMessage`: Message to show when no data
- `icon`: Heroicon component
- `iconColor`: Tailwind color class
- `borderColor`: Tailwind border color class

**Usage**:
```jsx
<DataTable
  title="Malware Samples"
  data={malwareData}
  columns={[
    { key: 'hash', label: 'Hash' },
    { key: 'type', label: 'Type' }
  ]}
  icon={ShieldExclamationIcon}
  iconColor="text-red-500"
/>
```

### 2. WhoisData

**Location**: `frontend/src/components/threat-intelligence/WhoisData.js`

Displays WHOIS domain registration information.

**Features**:
- Domain name, registrar, creation/expiry dates
- Status indicators
- Formatted date display
- Green color scheme

**Data Structure**:
```javascript
{
  data: [
    {
      name: "example.com",
      registrar: "Example Registrar",
      created_date: "2020-01-01",
      expires_date: "2025-01-01",
      status: "Active"
    }
  ]
}
```

### 3. MalwareData

**Location**: `frontend/src/components/threat-intelligence/MalwareData.js`

Displays malware sample information with threat indicators.

**Features**:
- Hash truncation for readability
- Detection rate indicators with color coding
- First/last seen timestamps
- Red color scheme for threat indication

**Data Structure**:
```javascript
{
  data: [
    {
      hash: "a1b2c3d4e5f6...",
      type: "Trojan",
      detection_rate: 75,
      first_seen: "2024-01-01",
      last_seen: "2024-12-01"
    }
  ]
}
```

### 4. PassiveDNSData

**Location**: `frontend/src/components/threat-intelligence/PassiveDNSData.js`

Displays passive DNS resolution records.

**Features**:
- Hostname and IP address display
- Record type indicators
- Timestamp information
- Purple color scheme

**Data Structure**:
```javascript
{
  passive_dns: [
    {
      hostname: "example.com",
      ip: "192.168.1.1",
      type: "A",
      first_seen: "2024-01-01",
      last_seen: "2024-12-01"
    }
  ]
}
```

### 5. URLListData

**Location**: `frontend/src/components/threat-intelligence/URLListData.js`

Displays lists of URLs associated with threats.

**Features**:
- URL display with truncation
- Domain and hostname information
- Date tracking
- Blue color scheme

**Data Structure**:
```javascript
{
  url_list: [
    {
      url: "http://malicious.example.com/path",
      domain: "example.com",
      hostname: "malicious.example.com",
      date: "2024-01-01",
      encoded: "http%3A//..."
    }
  ]
}
```

### 6. PulseData

**Location**: `frontend/src/components/threat-intelligence/PulseData.js`

Displays threat intelligence pulses with detailed information.

**Features**:
- Pulse name and description
- Author information
- Tag display with overflow handling
- Indicator counts
- Orange color scheme

**Data Structure**:
```javascript
{
  pulses: [
    {
      name: "Malicious Campaign",
      description: "Description of the threat",
      author_name: "Security Researcher",
      created: "2024-01-01",
      tags: ["malware", "phishing"],
      indicators_count: 25
    }
  ]
}
```

### 7. GeneralData

**Location**: `frontend/src/components/threat-intelligence/GeneralData.js`

Displays comprehensive domain information and metadata.

**Features**:
- Domain details and type information
- Alexa and WHOIS links
- Pulse count with color-coded severity
- Related threats (adversaries, malware families)
- Available sections display
- Validation and false positive information
- Blue color scheme

**Data Structure**:
```javascript
{
  indicator: "example.com",
  type_title: "Domain",
  alexa: "http://www.alexa.com/siteinfo/example.com",
  whois: "http://whois.domaintools.com/example.com",
  sections: ["general", "geo", "url_list"],
  pulse_info: {
    count: 15,
    related: {
      alienvault: {
        adversary: ["APT29"],
        malware_families: ["TrickBot"]
      }
    }
  }
}
```

## Integration

### In ReportDetail Component

The components are integrated into the ReportDetail component to replace the simple JSON display:

```jsx
{/* OTX Data */}
{reportData.results.api?.otx && (
  <div className="space-y-6">
    {/* General Domain Information */}
    {reportData.results.api.otx.domain?.general && (
      <GeneralData generalData={reportData.results.api.otx.domain.general} />
    )}

    {/* WHOIS Data */}
    {reportData.results.api.otx.domain?.whois && (
      <WhoisData whoisData={reportData.results.api.otx.domain.whois} />
    )}

    {/* Other components... */}
  </div>
)}
```

### In AnalysisResults Component

Similar integration in the AnalysisResults component for detailed analysis views.

## Benefits

1. **Structured Display**: Data is presented in organized, readable tables instead of raw JSON
2. **Interactive**: Modal popups allow detailed inspection of individual items
3. **Consistent**: Uniform styling and behavior across all data types
4. **Responsive**: Works well on different screen sizes
5. **Accessible**: Proper semantic HTML and keyboard navigation
6. **Dark Mode**: Full dark mode support
7. **Empty States**: Graceful handling of missing or empty data
8. **Reusable**: Components can be used across different parts of the application

## Color Coding

Each component uses a specific color scheme to help users quickly identify data types:

- **WHOIS Data**: Green (domain registration)
- **Malware Data**: Red (threats)
- **Passive DNS**: Purple (network activity)
- **URL Lists**: Blue (web resources)
- **Pulse Data**: Orange (threat intelligence)
- **General Data**: Blue (domain information)

## Future Enhancements

1. **Export Functionality**: Add export options for individual data tables
2. **Filtering**: Add column filtering and sorting capabilities
3. **Search**: Add search functionality within tables
4. **Charts**: Add visualization components for data trends
5. **Real-time Updates**: Add WebSocket support for live data updates
6. **Custom Fields**: Allow users to customize which fields are displayed

## Testing

Use the `backend/test-threat-data.js` script to generate test data:

```bash
cd backend
node test-threat-data.js
```

This will create a sample analysis with realistic threat intelligence data to test all components. 