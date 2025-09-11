#!/bin/bash

# Test script for VirusTotal proxy configuration using curl
# This helps verify the proxy works at the network level

echo "🧪 Testing VirusTotal API proxy with curl..."
echo "=============================================="

# Check if environment variables are set
if [ -z "$VIRUSTOTAL_API_KEY" ]; then
    echo "❌ VIRUSTOTAL_API_KEY not set"
    echo "   Please set it in your environment or .env file"
    exit 1
fi

if [ -z "$VIRUSTOTAL_PROXY_HOST" ] || [ -z "$VIRUSTOTAL_PROXY_PORT" ]; then
    echo "❌ Proxy configuration not set"
    echo "   Please set VIRUSTOTAL_PROXY_HOST and VIRUSTOTAL_PROXY_PORT"
    exit 1
fi

echo "📋 Configuration:"
echo "   API Key: ${VIRUSTOTAL_API_KEY:0:10}..."
echo "   Proxy Host: $VIRUSTOTAL_PROXY_HOST"
echo "   Proxy Port: $VIRUSTOTAL_PROXY_PORT"
echo "   Proxy Username: ${VIRUSTOTAL_PROXY_USERNAME:-"Not set"}"
echo "   Proxy Protocol: ${VIRUSTOTAL_PROXY_PROTOCOL:-"http"}"
echo ""

# Build curl command
CURL_CMD="curl -s -w '\nTime: %{time_total}s\nHTTP Code: %{http_code}\n'"

# Add proxy configuration
if [ -n "$VIRUSTOTAL_PROXY_USERNAME" ] && [ -n "$VIRUSTOTAL_PROXY_PASSWORD" ]; then
    CURL_CMD="$CURL_CMD --proxy-user $VIRUSTOTAL_PROXY_USERNAME:$VIRUSTOTAL_PROXY_PASSWORD"
fi

CURL_CMD="$CURL_CMD --proxy $VIRUSTOTAL_PROXY_HOST:$VIRUSTOTAL_PROXY_PORT"

# Add timeout and other options
CURL_CMD="$CURL_CMD --connect-timeout 10 --max-time 30"

# Test URL
TEST_URL="https://www.virustotal.com/vtapi/v2/url/report?apikey=$VIRUSTOTAL_API_KEY&resource=https://example.com"

echo "🔍 Testing VirusTotal API..."
echo "Command: $CURL_CMD"
echo "URL: $TEST_URL"
echo ""

# Execute the curl command
eval "$CURL_CMD '$TEST_URL'"

echo ""
echo "🏁 Test completed!"

# Additional proxy test without authentication
echo ""
echo "🔍 Testing proxy connectivity (without API call)..."
curl -s -w '\nTime: %{time_total}s\nHTTP Code: %{http_code}\n' \
     --proxy $VIRUSTOTAL_PROXY_HOST:$VIRUSTOTAL_PROXY_PORT \
     --connect-timeout 10 --max-time 30 \
     'https://httpbin.org/ip' 