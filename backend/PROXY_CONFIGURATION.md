# Proxy Configuration for VirusTotal API

This document explains how to configure proxy support for the VirusTotal API when it's blocked in your region.

## Overview

The analysis service now supports proxy configuration for VirusTotal API calls. This is useful when:
- VirusTotal is blocked in your region
- You need to use a VPN or proxy service to access VirusTotal
- You want to route VirusTotal traffic through a specific proxy

## Supported Proxy Services

### WebShare Proxy
WebShare is a popular proxy service that works well with VirusTotal API calls.

### Other Proxy Services
Any HTTP/HTTPS proxy service that supports:
- HTTP/HTTPS protocols
- Basic authentication (username/password)
- JSON API access

## Environment Variables

Add these variables to your `.env` file:

```bash
# VirusTotal API Configuration
VIRUSTOTAL_API_KEY=your_virustotal_api_key_here

# Proxy Configuration (Optional)
VIRUSTOTAL_PROXY_HOST=proxy.webshare.io
VIRUSTOTAL_PROXY_PORT=80
VIRUSTOTAL_PROXY_USERNAME=your_proxy_username
VIRUSTOTAL_PROXY_PASSWORD=your_proxy_password
VIRUSTOTAL_PROXY_PROTOCOL=http  # or https
```

## WebShare Proxy Setup

### 1. Get WebShare Proxy Credentials
1. Sign up at [WebShare.io](https://webshare.io)
2. Purchase a proxy plan
3. Go to your dashboard
4. Copy your proxy credentials:
   - Host: `proxy.webshare.io`
   - Port: Usually `80` or `443`
   - Username: Your WebShare username
   - Password: Your WebShare password

### 2. Configure Environment Variables
```bash
VIRUSTOTAL_PROXY_HOST=proxy.webshare.io
VIRUSTOTAL_PROXY_PORT=80
VIRUSTOTAL_PROXY_USERNAME=your_webshare_username
VIRUSTOTAL_PROXY_PASSWORD=your_webshare_password
VIRUSTOTAL_PROXY_PROTOCOL=http
```

### 3. Test Configuration
Run a test analysis to verify the proxy is working:

```bash
node test-virustotal-proxy.js
```

## Testing Proxy Configuration

Create a test file to verify your proxy setup:

```javascript
// test-virustotal-proxy.js
require('dotenv').config();
const analysisService = require('./src/services/analysisService');

async function testVirusTotalProxy() {
  console.log('🧪 Testing VirusTotal API with proxy...');
  
  try {
    const result = await analysisService.checkVirusTotal('https://example.com');
    console.log('✅ Test successful:', result);
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testVirusTotalProxy();
```

## Troubleshooting

### Common Issues

#### 1. Connection Refused
```
❌ VirusTotal API error: connect ECONNREFUSED
   Connection refused - check proxy configuration
```
**Solution**: Verify proxy host and port are correct

#### 2. Authentication Failed
```
❌ VirusTotal API error: 407 Proxy Authentication Required
```
**Solution**: Check username and password in environment variables

#### 3. Timeout
```
❌ VirusTotal API error: ETIMEDOUT
   Connection timeout - proxy might be slow or unreachable
```
**Solution**: 
- Try a different proxy server
- Increase timeout in the code
- Check proxy service status

#### 4. VirusTotal API Errors
```
❌ VirusTotal API error: 403 Forbidden
```
**Solution**: 
- Check your VirusTotal API key
- Verify API key has proper permissions
- Check API usage limits

### Debug Information

The service now provides detailed error information:

```javascript
{
  error: "Connection timeout",
  skipped: true,
  proxyUsed: true,
  errorCode: "ETIMEDOUT",
  httpStatus: null
}
```

## Security Considerations

1. **Environment Variables**: Never commit proxy credentials to version control
2. **Proxy Security**: Use HTTPS proxies when possible
3. **Credential Rotation**: Regularly rotate proxy credentials
4. **Monitoring**: Monitor proxy usage and costs

## Alternative Solutions

If proxy doesn't work, consider:

1. **VPN Service**: Use a VPN service instead of proxy
2. **Different Proxy**: Try different proxy providers
3. **API Alternatives**: Use alternative threat intelligence APIs
4. **Local Caching**: Cache VirusTotal results to reduce API calls

## Performance Notes

- Proxy connections may be slower than direct connections
- Timeout is increased to 15 seconds for proxy connections
- Consider implementing retry logic for failed requests
- Monitor proxy performance and switch providers if needed

## Example .env Configuration

```bash
# API Keys
VIRUSTOTAL_API_KEY=your_virustotal_api_key
PHISHTANK_API_KEY=your_phishtank_api_key
OTX_API_KEY=your_otx_api_key

# Proxy Configuration (WebShare Example)
VIRUSTOTAL_PROXY_HOST=proxy.webshare.io
VIRUSTOTAL_PROXY_PORT=80
VIRUSTOTAL_PROXY_USERNAME=your_username
VIRUSTOTAL_PROXY_PASSWORD=your_password
VIRUSTOTAL_PROXY_PROTOCOL=http

# Other Configuration
CUCKOO_HOST=http://localhost:8090
```

## Support

If you encounter issues with proxy configuration:

1. Check the troubleshooting section above
2. Verify your proxy service is working
3. Test with a simple curl command first
4. Check the application logs for detailed error messages 