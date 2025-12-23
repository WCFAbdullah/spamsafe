# SpamSafe PDF Scanner Chrome Extension

A Chrome extension that automatically scans PDF downloads for malicious content and blocks or allows them based on analysis results.

## Features

- **Automatic PDF Scanning**: Monitors all PDF downloads and scans them for malicious content
- **Real-time Protection**: Blocks malicious PDFs before they reach your computer
- **Visual Indicators**: Shows scan status on PDF links with color-coded indicators
- **Backend Integration**: Connects to SpamSafe analysis backend for comprehensive threat detection
- **User-friendly Interface**: Clean popup interface with statistics and settings
- **Configurable Settings**: Enable/disable features and configure backend connection

## Installation

### Development Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked" and select the `chrome-extension` folder
4. The extension will be installed and ready to use

### Production Installation

1. Package the extension as a `.zip` file
2. Upload to Chrome Web Store (requires developer account)
3. Users can install from the Chrome Web Store

## Configuration

### Backend Setup

1. Ensure the SpamSafe backend is running on `http://localhost:5000`
2. The extension will automatically connect to the backend
3. You can change the backend URL in the extension popup

### Extension Settings

- **Enable Scanner**: Turn the extension on/off
- **Show Notifications**: Display scan results as notifications
- **Auto-scan Links**: Automatically scan PDF links on web pages
- **Backend URL**: Configure the backend server URL

## How It Works

### Download Monitoring

1. The extension monitors all download events
2. When a PDF is detected, it triggers a scan
3. The scan result determines whether to allow or block the download
4. Users are notified of the scan results

### Link Scanning

1. The extension scans PDF links on web pages
2. Visual indicators show the scan status
3. Users can click indicators to see detailed scan results
4. Suspicious links are highlighted with warnings

### Backend Integration

The extension integrates with the SpamSafe backend API:

- **Scan Endpoint**: `/api/analysis/scan-pdf`
- **Health Check**: `/api/health`
- **Authentication**: Uses API keys for secure communication

## File Structure

```
chrome-extension/
├── manifest.json          # Extension manifest
├── background.js          # Background service worker
├── content.js            # Content script for page monitoring
├── popup.html            # Popup interface
├── popup.js              # Popup functionality
├── popup.css             # Popup styling
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # This file
```

## API Integration

### Scan PDF Endpoint

```javascript
POST /api/analysis/scan-pdf
Content-Type: application/json

{
  "filename": "document.pdf",
  "url": "https://example.com/document.pdf",
  "analysisType": "url_analysis"
}
```

### Response Format

```javascript
{
  "isMalicious": false,
  "riskScore": 15,
  "warnings": ["Suspicious domain detected"],
  "method": "heuristic",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## Permissions

The extension requires the following permissions:

- `downloads`: Monitor and control downloads
- `downloads.shelf`: Access download shelf
- `storage`: Store settings and scan history
- `activeTab`: Access current tab information
- `tabs`: Access tab information
- `webRequest`: Monitor web requests
- `webRequestBlocking`: Block malicious requests
- `declarativeNetRequest`: Advanced request blocking

## Development

### Local Development

1. Make changes to the extension files
2. Go to `chrome://extensions/`
3. Click the refresh button on the extension card
4. Test the changes

### Building for Production

1. Create a ZIP file of the extension folder
2. Remove development files (if any)
3. Test the extension thoroughly
4. Upload to Chrome Web Store

## Troubleshooting

### Common Issues

1. **Backend Connection Failed**

   - Check if the backend is running
   - Verify the backend URL in settings
   - Check network connectivity

2. **Downloads Not Being Scanned**

   - Ensure the extension is enabled
   - Check if the file is actually a PDF
   - Verify download permissions

3. **Visual Indicators Not Showing**
   - Check if auto-scan is enabled
   - Verify content script is loaded
   - Check for JavaScript errors in console

### Debug Mode

1. Open Chrome DevTools
2. Go to the Extensions tab
3. Click "Inspect views: background page"
4. Check console for error messages

## Security Considerations

- The extension only scans PDF files
- No file content is stored locally
- All scanning is done through the secure backend API
- User privacy is protected through minimal data collection

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:

- Create an issue in the repository
- Check the documentation
- Contact the development team

## Changelog

### Version 1.0.0

- Initial release
- Basic PDF scanning functionality
- Backend integration
- User interface
- Settings configuration

