const express = require('express');
const cors = require('cors');
const { requestLogger } = require('./middleware/logger');
const {
  jsonSyntaxErrorHandler,
  notFoundHandler,
  serverErrorHandler
} = require('./middleware/errorHandler');
const { usersRouter, resetUsers } = require('./routes/users');
const { proxyRouter } = require('./routes/proxy');

const app = express();
const PORT = process.env.PORT || 3001;

// Expose real Express & diagnostic headers to browser fetch() responses
app.use(cors({
  exposedHeaders: [
    'X-Request-Id',
    'X-Simulator-Server',
    'X-Powered-By',
    'ETag',
    'Date'
  ]
}));

app.use(requestLogger);
app.use(express.json());
app.use(jsonSyntaxErrorHandler);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Express HTTP simulator backend is running',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// Sample REST resource endpoints
app.use('/api/users', usersRouter);

// SSRF-protected external API proxy for CORS-restricted external endpoints
app.use('/api/proxy', proxyRouter);

// Restore initial sample users for repeatable classroom demonstrations
app.post('/api/reset', (req, res) => {
  const users = resetUsers();
  res.status(200).json({
    success: true,
    message: 'In-memory user collection reset to initial sample data',
    count: users.length,
    data: users
  });
});

// Controlled 404 Not Found demonstration endpoint
app.get('/api/not-found', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: 'The requested resource was not found on this server'
  });
});

// Controlled 500 Internal Server Error demonstration endpoint
app.get('/api/error', (req, res) => {
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: 'Simulated server failure: an unexpected internal error occurred while processing the request'
  });
});

// Fallback handlers
app.use(notFoundHandler);
app.use(serverErrorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`HTTP Simulator Backend running on http://localhost:${PORT}`);
    console.log('Available endpoints:');
    console.log('  GET    /api/health');
    console.log('  GET    /api/users');
    console.log('  GET    /api/users/:id');
    console.log('  POST   /api/users');
    console.log('  PUT    /api/users/:id');
    console.log('  DELETE /api/users/:id');
    console.log('  POST   /api/reset');
    console.log('  GET    /api/not-found (404)');
    console.log('  GET    /api/error     (500)');
  });
}

module.exports = app;
