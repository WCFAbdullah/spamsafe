# Quick Proxy Setup for VirusTotal API

## 🚀 Quick Start (WebShare Proxy)

### 1. Get WebShare Proxy Credentials

1. Go to [WebShare.io](https://webshare.io)
2. Sign up and purchase a proxy plan
3. Copy your credentials from the dashboard

### 2. Configure Environment Variables

Add these to your `.env` file:

```bash
# Your VirusTotal API key
VIRUSTOTAL_API_KEY=your_virustotal_api_key_here

# WebShare Proxy Configuration
VIRUSTOTAL_PROXY_HOST=proxy.webshare.io
VIRUSTOTAL_PROXY_PORT=80
VIRUSTOTAL_PROXY_USERNAME=your_webshare_username
VIRUSTOTAL_PROXY_PASSWORD=your_webshare_password
VIRUSTOTAL_PROXY_PROTOCOL=http
```

### 3. Test the Configuration

```bash
# Test with curl (network level)
./test-proxy-curl.sh

# Test with Node.js (application level)
node test-virustotal-proxy.js
```

### 4. Restart Your Application

```bash
# Restart the backend server
npm run dev
```

## 🔧 Alternative Proxy Services

### Bright Data

```bash
VIRUSTOTAL_PROXY_HOST=brd.superproxy.io
VIRUSTOTAL_PROXY_PORT=22225
VIRUSTOTAL_PROXY_USERNAME=brd-customer-hl_xxx-zone-static
VIRUSTOTAL_PROXY_PASSWORD=xxx
```

### SmartProxy

```bash
VIRUSTOTAL_PROXY_HOST=gate.smartproxy.com
VIRUSTOTAL_PROXY_PORT=7000
VIRUSTOTAL_PROXY_USERNAME=username
VIRUSTOTAL_PROXY_PASSWORD=password
```

## 🧪 Testing

### Test 1: Network Level (curl)

```bash
chmod +x test-proxy-curl.sh
./test-proxy-curl.sh
```

### Test 2: Application Level (Node.js)

```bash
node test-virustotal-proxy.js
```

### Test 3: Full Analysis

Run a complete URL analysis through your application and check the logs.

## 🐛 Troubleshooting

### Common Issues:

1. **Connection Refused**

   - Check proxy host and port
   - Verify proxy service is active

2. **Authentication Failed (407)**

   - Check username and password
   - Verify credentials are correct

3. **Timeout**

   - Try a different proxy server
   - Check proxy service status

4. **VirusTotal API Errors**
   - Verify your API key is valid
   - Check API usage limits

## 📊 Expected Output

When working correctly, you should see:

```
🌐 VirusTotal proxy configured: http://proxy.webshare.io:80
🌐 Using proxy for VirusTotal API call
✅ VirusTotal API call successful via proxy
```

## 💡 Tips

1. **Start with WebShare** - It's reliable and affordable
2. **Test with curl first** - Verify proxy works at network level
3. **Check logs** - Detailed error messages help with debugging
4. **Use HTTPS proxies** - More secure when available
5. **Monitor costs** - Proxy services charge per request

## 🔒 Security Notes

- Never commit proxy credentials to version control
- Use environment variables for all sensitive data
- Consider rotating proxy credentials regularly
- Monitor proxy usage and costs

## 📞 Support

If you encounter issues:

1. Check the troubleshooting section
2. Verify your proxy service is working
3. Test with the provided scripts
4. Check application logs for detailed errors
