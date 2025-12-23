# SpamSafe PDF Scanner - Installation Guide

## Quick Installation Steps

### 1. **Remove Old Extension (if installed)**

- Go to `chrome://extensions/`
- Find "SpamSafe PDF Scanner" and click "Remove"
- This clears any cached files

### 2. **Load Fresh Extension**

- Enable "Developer mode" (toggle in top right)
- Click "Load unpacked"
- Select the `chrome-extension` folder
- The extension should load without errors

### 3. **Verify Installation**

- Check that the extension icon appears in the toolbar
- Click the extension icon to open the popup
- You should see the settings interface

## Troubleshooting

### If you still see import errors:

1. **Hard refresh the extension:**

   - Go to `chrome://extensions/`
   - Find the extension and click the refresh button
   - Or remove and reload the extension

2. **Clear browser cache:**

   - Press `Ctrl+Shift+Delete` (or `Cmd+Shift+Delete` on Mac)
   - Clear cached images and files
   - Reload the extension

3. **Check file structure:**
   - Ensure all files exist in the `chrome-extension` folder
   - Verify `manifest.json` points to `background-new.js`

### Expected Behavior:

- ✅ Extension loads without errors
- ✅ Popup interface works
- ⚠️ Backend connection fails (normal if backend isn't running)
- ✅ Extension falls back to heuristic analysis

## File Structure

```
chrome-extension/
├── manifest.json          ✓ Points to background-new.js
├── background-new.js     ✓ Clean background script
├── content.js           ✓ Page monitoring
├── popup.html           ✓ User interface
├── popup.js             ✓ Interface logic
├── popup.css            ✓ Styling
├── icons/               ✓ All PNG icons present
└── TROUBLESHOOTING.md   ✓ Help documentation
```

## Testing the Extension

### Test PDF Download Scanning:

1. Try downloading any PDF file
2. Check the extension popup for scan results
3. Look for notifications about scan status

### Test Link Scanning:

1. Visit a webpage with PDF links
2. Look for scan indicators next to PDF links
3. Click indicators to see scan details

## Backend Integration

The extension works in two modes:

### With Backend (Recommended):

- Start your SpamSafe backend on `http://localhost:5000`
- Extension will use full API analysis
- More accurate threat detection

### Without Backend (Fallback):

- Extension uses heuristic analysis
- Basic pattern matching for suspicious PDFs
- Still provides some protection

## Support

If you encounter issues:

1. Check the browser console for error messages
2. Verify all files are present and readable
3. Try removing and reinstalling the extension
4. Check the TROUBLESHOOTING.md file for detailed solutions
