require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { errorHandler } = require('./middlewares/errorHandler');

const authRoutes = require('./routes/auth.routes');
const scanRoutes = require('./routes/scan.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const quizRoutes = require('./routes/quiz.routes');
const reportsRoutes = require('./routes/reports.routes');

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:8080',
    'http://192.168.1.6:8080',
    process.env.FRONTEND_URL,
    /\.lovable\.app$/,
    /\.antigravity\.dev$/,
    /\.vercel\.app$/
  ].filter(Boolean),
  credentials: true
}));
app.use(express.json());

// Main Routes
app.use('/api/auth', authRoutes);
app.use('/api/scan', scanRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/reports', reportsRoutes);

// Health Endpoint
app.get('/api/health', async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      success: true,
      data: { status: 'ok', database: 'connected', version: '1.0.0' }
    });
  } catch (err) {
    res.status(500).json({ success: false, data: { status: 'error', database: 'disconnected' } });
  }
});

// Error handling middleware
app.use(errorHandler);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`PhishGuard Engine running on port ${PORT}`);
});
