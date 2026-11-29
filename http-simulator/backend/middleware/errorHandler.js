/**
 * Handles malformed JSON payloads sent by clients (400 Bad Request).
 */
function jsonSyntaxErrorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: 'Invalid JSON syntax in request body. Check quotes, commas, and braces.',
      details: err.message
    });
  }
  return next(err);
}

/**
 * Handles unmatched routes (404 Not Found).
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} not found on this server`
  });
}

/**
 * Fallback error handler (500 Internal Server Error).
 */
function serverErrorHandler(err, req, res, _next) {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: err.message || 'An unexpected internal server error occurred'
  });
}

module.exports = {
  jsonSyntaxErrorHandler,
  notFoundHandler,
  serverErrorHandler
};
