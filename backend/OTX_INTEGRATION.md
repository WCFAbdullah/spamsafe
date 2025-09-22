# OTX AlienVault API Integration

## Overview

The SpamSafe Analyzer now includes integration with OTX AlienVault's threat intelligence platform to provide enhanced URL analysis capabilities.

## Features

### 1. Domain Reputation Analysis

- Checks domain reputation scores
- Identifies low-reputation domains
- Provides reputation-based threat scoring

### 2. Threat Intelligence Lookup

- Searches for domain-specific threats
- Identifies threat indicators and patterns
- Provides detailed threat intelligence data

### 3. URL-Specific Analysis

- Checks URL against threat intelligence pulses
- Identifies malicious URL patterns
- Provides URL-specific threat indicators

## Configuration

### Environment Variables

Add the following to your `.env` file:

```bash
# OTX AlienVault API Key
OTX_API_KEY=your_otx_api_key_here
```

### Getting an OTX API Key

1. Visit [OTX AlienVault](https://otx.alienvault.com/)
2. Create a free account
3. Go to your profile settings
4. Generate an API key
5. Copy the API key to your environment variables

## API Endpoints Used

### 1. Domain Reputation

```
GET https://otx.alienvault.com/api/v1/indicators/domain/{domain}/reputation
```

### 2. URL Analysis

```
GET https://otx.alienvault.com/api/v1/indicators/url/{url}/general
```

### 3. Threat Intelligence

```
GET https://otx.alienvault.com/api/v1/indicators/domain/{domain}/threats
```

## Threat Scoring

The OTX integration contributes to the overall threat score in the following ways:

### Domain Reputation

- **Low reputation (< 50)**: +25 points
- **Medium reputation (50-70)**: +10 points
- **High reputation (> 70)**: +0 points

### Threat Intelligence

- **Each threat indicator**: +15 points
- **Each threat pulse**: +10 points

### Evidence Collection

- Domain reputation scores
- Threat intelligence indicators
- URL-specific threat pulses
- Malicious domain patterns

## Security Recommendations

When OTX findings are detected, the system provides:

1. **High Priority**: Review threat intelligence
2. **Medium Priority**: Monitor domain reputation
3. **Technical Actions**: Implement domain reputation monitoring

## Error Handling

The system gracefully handles:

- Missing API keys
- Network timeouts
- API rate limits
- Invalid responses

### Graceful Degradation

The SpamSafe Analyzer is designed to work even when some API keys are missing:

1. **Missing API Keys**: Services are skipped with clear logging
2. **Network Failures**: Individual API failures don't stop the entire analysis
3. **Rate Limits**: Failed requests are logged but don't break the analysis
4. **Fallback Analysis**: Sandbox analysis continues regardless of API availability

### Example Log Output

```
🌐 Running API analysis for: https://example.com/suspicious
✅ Available API services: OTX AlienVault
⚠️ VirusTotal API key not configured - skipping VirusTotal analysis
⚠️ PhishTank API key not configured - skipping PhishTank analysis
📊 API Analysis Summary: 1 successful, 2 skipped, 0 failed
```

## Rate Limits

OTX AlienVault has the following rate limits:

- **Free tier**: 4 requests per minute
- **Paid tiers**: Higher limits available

## Integration Benefits

1. **Enhanced Detection**: Combines multiple threat intelligence sources
2. **Real-time Analysis**: Provides up-to-date threat information
3. **Comprehensive Coverage**: Covers domains, URLs, and threat patterns
4. **Professional Grade**: Uses enterprise-level threat intelligence

## Troubleshooting

### Common Issues

1. **API Key Not Configured**

   - Error: "OTX API key not configured"
   - Solution: Add OTX_API_KEY to environment variables

2. **Rate Limit Exceeded**

   - Error: 429 Too Many Requests
   - Solution: Implement rate limiting or upgrade API tier

3. **Network Timeout**
   - Error: Request timeout
   - Solution: Check network connectivity and API endpoint availability

### Debug Mode

Enable debug logging by setting:

```bash
NODE_ENV=development
```

This will show detailed OTX API request/response logs.

## Future Enhancements

1. **Batch Analysis**: Support for bulk URL analysis
2. **Historical Data**: Track threat intelligence over time
3. **Custom Indicators**: Support for custom threat indicators
4. **Integration APIs**: Webhook support for real-time updates
