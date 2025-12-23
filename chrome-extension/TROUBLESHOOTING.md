# SpamSafe PDF Scanner - Troubleshooting Guide

## Common Issues and Solutions

### 1. Extension Loading Errors

#### Error: "Could not load icon 'icons/icon16.png'"

**Solution:** The PNG icon files are now created. Make sure all icon files exist:

- `icons/icon16.png`
- `icons/icon32.png`
- `icons/icon48.png`
- `icons/icon128.png`

#### Error: "webRequestBlocking requires manifest version of 2 or lower"

**Solution:** This permission has been removed from the manifest.json. The extension now uses Manifest V3 compatible permissions.

#### Error: "Service worker registration failed"

**Solution:** This is usually caused by JavaScript syntax errors or module import issues. The background.js file has been cleaned and no longer uses ES6 module imports.

#### Error: "The requested module './backend-integration.js' does not provide an export"

**Solution:** The background.js file no longer imports from external modules. All code is now self-contained.

### 2. Backend Connection Issues

#### Error: "Backend connection test failed: TypeError: Failed to fetch"

**Expected Behavior:** This error is normal when the SpamSafe backend is not running. The extension will fall back to heuristic analysis.

**To Fix:**

1. Start the SpamSafe backend server on `http://localhost:5000`
2. Ensure the backend API is accessible
3. Test the connection in the extension popup

### 3. Extension Installation Steps

1. **Open Chrome Extensions Page:**

   - Go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)

2. **Load the Extension:**

   - Click "Load unpacked"
   - Select the `chrome-extension` folder
   - The extension should load without errors

3. **Verify Installation:**
   - Check that the extension icon appears in the toolbar
   - Click the extension icon to open the popup
   - Verify all settings are accessible

### 4. Testing the Extension

#### Test PDF Download Scanning:

1. Try downloading a PDF file from any website
2. Check the extension popup for scan results
3. Look for notifications about scan status

#### Test Link Scanning:

1. Visit a webpage with PDF links
2. Look for scan indicators next to PDF links
3. Click indicators to see scan details

### 5. Debug Information

#### Check Extension Console:

1. Go to `chrome://extensions/`
2. Find "SpamSafe PDF Scanner"
3. Click "Inspect views: background page"
4. Check the console for error messages

#### Check Popup Console:

1. Right-click on the extension popup
2. Select "Inspect"
3. Check the console for popup-related errors

### 6. File Structure Verification

Ensure all required files exist:

```
chrome-extension/
├── manifest.json          ✓
├── background.js         ✓
├── content.js           ✓
├── popup.html           ✓
├── popup.js             ✓
├── popup.css            ✓
├── icons/
│   ├── icon16.png       ✓
│   ├── icon32.png       ✓
│   ├── icon48.png       ✓
│   └── icon128.png      ✓
```

### 7. Common Solutions

#### If Extension Won't Load:

1. Check that all files exist and are readable
2. Verify manifest.json syntax
3. Ensure no JavaScript syntax errors
4. Try reloading the extension

#### If Backend Connection Fails:

1. Verify backend is running on correct port
2. Check firewall settings
3. Test backend URL in browser
4. Use extension's "Test Connection" button

#### If PDFs Aren't Being Scanned:

1. Check that extension is enabled
2. Verify download permissions
3. Test with different PDF files
4. Check console for error messages

### 8. Reset Extension

If all else fails:

1. Remove the extension from Chrome
2. Clear browser cache
3. Reload the extension
4. Reconfigure settings

### 9. Support

For additional help:

1. Check the browser console for specific error messages
2. Verify all file permissions
3. Test with a fresh Chrome profile
4. Contact the development team with specific error details

## Quick Fix Checklist

- [ ] All PNG icons exist in `icons/` folder
- [ ] manifest.json has no syntax errors
- [ ] background.js has no import statements
- [ ] Extension loads without console errors
- [ ] Backend is running (optional for basic functionality)
- [ ] Extension has proper permissions
- [ ] No JavaScript syntax errors in any files
