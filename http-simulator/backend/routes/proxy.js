const express = require('express');
const dns = require('dns').promises;
const net = require('net');

const router = express.Router();

const ALLOWED_METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
const BLOCKED_HOSTNAMES = new Set(['localhost', 'localhost.localdomain', '0.0.0.0']);

function isPrivateOrReservedIPv4(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some(n => Number.isNaN(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function isPrivateOrReservedIPv6(ip) {
  const normalized = ip.toLowerCase();
  if (normalized === '::1' || normalized === '::') return true;
  if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true; // ULA
  if (normalized.startsWith('fe80:')) return true; // link-local
  if (normalized.startsWith('::ffff:')) {
    const v4 = normalized.slice(7);
    if (net.isIPv4(v4)) return isPrivateOrReservedIPv4(v4);
  }
  return false;
}

function isBlockedIp(ip) {
  if (net.isIPv4(ip)) return isPrivateOrReservedIPv4(ip);
  if (net.isIPv6(ip)) return isPrivateOrReservedIPv6(ip);
  return true;
}

/**
 * POST /api/proxy
 * Forwards external HTTP/HTTPS requests when browser CORS blocks direct fetch().
 * Enforces SSRF protections: protocol allowlist and private/loopback IP blocking.
 */
router.post('/', async (req, res) => {
  const { method = 'GET', url, headers = {}, body, timeoutMs = 15000 } = req.body || {};
  const upperMethod = String(method).toUpperCase();

  if (!ALLOWED_METHODS.has(upperMethod)) {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: `Unsupported HTTP method: ${upperMethod}`
    });
  }

  if (!url || typeof url !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: 'A valid target URL is required'
    });
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(url.trim());
  } catch {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: 'Invalid URL format'
    });
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: 'Only HTTP and HTTPS protocols are permitted'
    });
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  if (BLOCKED_HOSTNAMES.has(hostname)) {
    return res.status(403).json({
      success: false,
      error: 'Forbidden',
      message: 'Proxy access to loopback or local hostnames is blocked for security (SSRF protection).'
    });
  }

  try {
    if (net.isIP(hostname)) {
      if (isBlockedIp(hostname)) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'Proxy access to private or loopback IP addresses is blocked (SSRF protection).'
        });
      }
    } else {
      const addresses = await dns.lookup(hostname, { all: true });
      if (!addresses.length || addresses.some(entry => isBlockedIp(entry.address))) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'Target hostname resolved to a private or loopback IP address (SSRF protection).'
        });
      }
    }
  } catch (err) {
    return res.status(502).json({
      success: false,
      error: 'DNS Resolution Failed',
      message: `Could not resolve host "${hostname}": ${err.message}`
    });
  }

  const controller = new AbortController();
  const safeTimeout = Math.min(Math.max(Number(timeoutMs) || 15000, 1000), 30000);
  const timer = setTimeout(() => controller.abort(), safeTimeout);

  const forwardHeaders = {};
  if (headers && typeof headers === 'object') {
    Object.entries(headers).forEach(([k, v]) => {
      const lower = k.toLowerCase();
      if (lower !== 'host' && lower !== 'content-length' && v !== undefined) {
        forwardHeaders[k] = String(v);
      }
    });
  }

  const fetchOptions = {
    method: upperMethod,
    headers: forwardHeaders,
    signal: controller.signal
  };

  if (body && (upperMethod === 'POST' || upperMethod === 'PUT' || upperMethod === 'PATCH')) {
    fetchOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
  }

  const start = performance.now();
  try {
    const upstream = await fetch(parsedUrl.toString(), fetchOptions);
    const responseTime = Math.max(1, Math.round(performance.now() - start));
    const rawBody = await upstream.text();

    const responseHeaders = {};
    upstream.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    return res.status(200).json({
      proxied: true,
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
      body: rawBody,
      responseTime,
      size: Buffer.byteLength(rawBody, 'utf8')
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      return res.status(504).json({
        success: false,
        error: 'Gateway Timeout',
        message: `External request timed out after ${safeTimeout}ms`
      });
    }
    return res.status(502).json({
      success: false,
      error: 'Bad Gateway',
      message: `Failed to reach external endpoint: ${err.message}`
    });
  } finally {
    clearTimeout(timer);
  }
});

module.exports = { proxyRouter: router };
