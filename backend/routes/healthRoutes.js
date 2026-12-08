const express = require('express');
const { getDatabaseStatus, isDatabaseConnected, getLastDbError } = require('../config/db');

const router = express.Router();

// @desc    Get server and database health status
// @route   GET /api/health
router.get('/', (req, res) => {
  const dbStatus = getDatabaseStatus();
  const dbConnected = isDatabaseConnected();

  const payload = {
    status: dbConnected ? 'healthy' : 'degraded',
    service: 'Backend Deployment Lab',
    database: dbStatus,
    environment: process.env.NODE_ENV || 'development',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  };

  if (!dbConnected && getLastDbError()) {
    payload.databaseError = getLastDbError();
  }

  res.status(200).json(payload);
});

module.exports = router;
