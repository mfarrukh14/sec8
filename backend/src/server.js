const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const dosRoutes = require('./routes/dos');
const analyticsRoutes = require('./routes/analytics');
const logger = require('./utils/logger');
const { authMiddleware } = require('./middleware/auth');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: true, // Allow all origins
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// CORS configuration - Allow all origins for development
app.use(cors({
  origin: true, // Allow all origins
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dos', authMiddleware, dosRoutes);
app.use('/api/analytics', authMiddleware, analyticsRoutes);

// WebSocket connection for real-time updates
const clients = new Set();

io.on('connection', (socket) => {
  clients.add(socket);
  logger.info('New WebSocket connection established');

  socket.on('disconnect', () => {
    clients.delete(socket);
    logger.info('WebSocket connection closed');
  });

  socket.on('error', (error) => {
    logger.error('WebSocket error:', error);
    clients.delete(socket);
  });

  // Send initial connection message
  socket.emit('connection', {
    type: 'connection',
    message: 'Connected to Section8 backend',
    timestamp: new Date().toISOString()
  });
});

// Broadcast function for real-time updates
global.broadcastToClients = (data) => {
  clients.forEach((client) => {
    if (client.connected) {
      client.emit('broadcast', data);
    }
  });
};

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.originalUrl
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  logger.info(`🚀 Section8 Backend Server running on port ${PORT}`);
  logger.info(`🌐 Environment: ${process.env.NODE_ENV}`);
  logger.info(`🔒 CORS Origin: ${process.env.CORS_ORIGIN}`);
  logger.info(`🔑 JWT Secret: ${process.env.JWT_SECRET ? 'Loaded' : 'Not found - using fallback'}`);
});

module.exports = app;
