#!/bin/bash

# SpamSafe PDF Scanner Chrome Extension Installation Script

echo "SpamSafe PDF Scanner Chrome Extension Installation"
echo "================================================="

# Check if Chrome is installed
if ! command -v google-chrome &> /dev/null && ! command -v chromium-browser &> /dev/null; then
    echo "Error: Chrome or Chromium browser not found."
    echo "Please install Chrome or Chromium to use this extension."
    exit 1
fi

# Create icons directory if it doesn't exist
mkdir -p icons

# Create simple PNG icons from SVG (requires ImageMagick or similar)
if command -v convert &> /dev/null; then
    echo "Creating PNG icons from SVG..."
    convert icons/icon.svg -resize 16x16 icons/icon16.png
    convert icons/icon.svg -resize 32x32 icons/icon32.png
    convert icons/icon.svg -resize 48x48 icons/icon48.png
    convert icons/icon.svg -resize 128x128 icons/icon128.png
    echo "Icons created successfully."
else
    echo "Warning: ImageMagick not found. Please create PNG icons manually:"
    echo "  - icon16.png (16x16)"
    echo "  - icon32.png (32x32)"
    echo "  - icon48.png (48x48)"
    echo "  - icon128.png (128x128)"
fi

# Check if backend is running
echo "Checking backend connection..."
if curl -s http://localhost:5000/api/health > /dev/null; then
    echo "✓ Backend is running on http://localhost:5000"
else
    echo "⚠ Warning: Backend not running on http://localhost:5000"
    echo "  Please start the SpamSafe backend before using the extension."
fi

# Create installation instructions
cat > INSTALL_INSTRUCTIONS.md << EOF
# Installation Instructions

## Manual Installation

1. Open Chrome and navigate to \`chrome://extensions/\`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked" and select this folder
4. The extension will be installed and ready to use

## Configuration

1. Click the extension icon in the toolbar
2. Configure the backend URL if needed (default: http://localhost:5000)
3. Enable/disable features as desired
4. Test the connection to ensure everything is working

## Usage

- The extension will automatically scan PDF downloads
- PDF links on web pages will show scan indicators
- Click the extension icon to view statistics and settings

## Troubleshooting

- If downloads aren't being scanned, check that the extension is enabled
- If the backend connection fails, verify the backend is running
- Check the browser console for error messages
EOF

echo ""
echo "Installation files prepared successfully!"
echo ""
echo "Next steps:"
echo "1. Open Chrome and go to chrome://extensions/"
echo "2. Enable 'Developer mode'"
echo "3. Click 'Load unpacked' and select this folder"
echo "4. Configure the extension settings"
echo ""
echo "For detailed instructions, see INSTALL_INSTRUCTIONS.md"

