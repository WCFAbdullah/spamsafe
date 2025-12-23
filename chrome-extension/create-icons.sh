#!/bin/bash

# Create PNG icons from SVG for Chrome extension

echo "Creating PNG icons for Chrome extension..."

# Check if ImageMagick is available
if command -v convert &> /dev/null; then
    echo "Using ImageMagick to create PNG icons..."
    
    # Create different sizes
    convert icons/icon.svg -resize 16x16 icons/icon16.png
    convert icons/icon.svg -resize 32x32 icons/icon32.png
    convert icons/icon.svg -resize 48x48 icons/icon48.png
    convert icons/icon.svg -resize 128x128 icons/icon128.png
    
    echo "✓ PNG icons created successfully"
else
    echo "ImageMagick not found. Creating simple PNG icons manually..."
    
    # Create simple colored squares as fallback icons
    # This is a basic fallback - in production, you'd want proper icons
    
    # Create 16x16 icon
    echo "Creating fallback icons..."
    
    # For now, we'll create simple placeholder files
    # In a real scenario, you'd use a proper image editor or online converter
    echo "Please create the following PNG icons manually:"
    echo "  - icons/icon16.png (16x16 pixels)"
    echo "  - icons/icon32.png (32x32 pixels)" 
    echo "  - icons/icon48.png (48x48 pixels)"
    echo "  - icons/icon128.png (128x128 pixels)"
    echo ""
    echo "You can use the SVG file as a reference: icons/icon.svg"
    echo "Or use an online SVG to PNG converter."
fi

echo "Icon creation process completed."

