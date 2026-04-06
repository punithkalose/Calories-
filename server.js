require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const foodRoutes = require('./routes/food');
const chatRoutes = require('./routes/chat');
const plannerRoutes = require('./routes/planner');
const trackerRoutes = require('./routes/tracker');
const { initDB } = require('./services/database');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ──────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// ── Routes ──────────────────────────────────────────────────
app.use('/api/food', foodRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/planner', plannerRoutes);
app.use('/api/tracker', trackerRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      gemini: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here',
      nutritionix: true, // Mocked to true since it's now handled by Gemini
    },
  });
});

// Catch-all: serve frontend SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ── Global Error Handler ────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    hint: err.hint || null,
  });
});

// ── Start ───────────────────────────────────────────────────
initDB();
app.listen(PORT, () => {
  console.log(`\n🚀 AI Calorie Tracker running at http://localhost:${PORT}`);
  console.log(`   Gemini AI: ${process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here' ? '✅ Configured' : '⚠️  Not configured'}`);
  console.log(`   Food Database: ✅ Hosted by Gemini\n`);
});
