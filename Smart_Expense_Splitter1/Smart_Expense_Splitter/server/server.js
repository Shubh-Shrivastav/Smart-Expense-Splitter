const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const sequelize = require('./config/database');
const billRoutes = require('./routes/bill');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/bill', billRoutes);

// Health-check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── MySQL Connection ────────────────────────────────────────────────────────

async function startServer() {
  // Attempt MySQL connection
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to MySQL Database');
    
    // Sync models
    await sequelize.sync();
    console.log('✅ Database models synchronized');
  } catch (err) {
    console.error('❌ MySQL connection failed:', err.message);
    console.warn('   Continuing without database — results will not be persisted.\n');
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

startServer();
