import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import { verifyDatabaseConnection } from './config/database.js';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';

import { authenticateToken } from './middleware/auth.middleware.js';

const app = express();

const PORT = Number(process.env.PORT || 5001);
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Security middleware
app.disable('x-powered-by');
app.use(helmet());

app.use(
  cors({
    origin: FRONTEND_URL,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parse JSON requests
app.use(express.json({ limit: '10kb' }));

// API rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

app.use('/api', apiLimiter);

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await verifyDatabaseConnection();

    return res.status(200).json({
      success: true,
      message: 'API and database are working.',
      data: {
        api: 'connected',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    return res.status(503).json({
      success: false,
      message: 'Database connection is unavailable.',
    });
  }
});

// Public authentication routes
app.use('/api/auth', authRoutes);

// Protected user profile routes
app.use('/api/users', authenticateToken, userRoutes);

// Handle unknown routes
app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: 'API endpoint not found.',
  });
});

// Global error handler
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  // Malformed JSON request
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request body.',
    });
  }

  // Request payload exceeds the configured limit
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Request payload is too large.',
    });
  }

  console.error('Server error:', err);

  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);

  verifyDatabaseConnection()
    .then(() => {
      console.log('MySQL database connected successfully');
    })
    .catch((error) => {
      console.error('MySQL database connection failed:', error.message);
    });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  server.close(() => {
    console.log('Server closed successfully.');
    process.exit(0);
  });
});
