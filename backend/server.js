const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const healthRoutes = require('./routes/healthRoutes');
const studentRoutes = require('./routes/studentRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

dotenv.config();

const app = express();

// Configure CORS from CLIENT_URL (supports comma-separated origins)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g., Postman, curl, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    service: 'Backend Deployment Lab API',
    tagline: 'Develop. Deploy. Test. Monitor.',
    environment: process.env.NODE_ENV || 'development',
    endpoints: [
      'GET /api/health',
      'GET /api/students',
      'GET /api/students/:id',
      'POST /api/students',
      'PUT /api/students/:id',
      'PATCH /api/students/:id',
      'DELETE /api/students/:id',
      'POST /api/students/seed',
    ],
  });
});

// API Routes
app.use('/api/health', healthRoutes);
app.use('/api/students', studentRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';

const startServer = async () => {
  await connectDB();

  app.listen(PORT, HOST, () => {
    console.log(
      `[Server] Backend Deployment Lab running in ${process.env.NODE_ENV || 'development'} mode on http://${HOST}:${PORT}`
    );
  });
};

startServer();
