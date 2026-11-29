const crypto = require('crypto');

/**
 * Logs incoming HTTP requests and attaches real diagnostic headers
 * exposed via CORS so the frontend Inspector can read them.
 */
function requestLogger(req, res, next) {
  const startTime = process.hrtime.bigint();
  const requestId = crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : Date.now().toString(36);

  res.setHeader('X-Request-Id', requestId);
  res.setHeader('X-Simulator-Server', 'Express.js / Node HTTP');

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startTime) / 1e6;
    console.log(`[${requestId}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs.toFixed(1)}ms)`);
  });

  next();
}

module.exports = { requestLogger };
