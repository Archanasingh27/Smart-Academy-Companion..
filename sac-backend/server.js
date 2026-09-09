import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import connectDB from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import departmentRoutes from './routes/departmentRoutes.js';
import facultyAccessRoutes from './routes/facultyAccessRoutes.js';
import assignmentRoutes from './routes/assignmentRoutes.js';
import marksRoutes from './routes/marksRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import timetableRoutes from './routes/timetableRoutes.js';
import doubtRoutes from './routes/doubtRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import chatRoutes from './routes/chatRoutes.js';

const app = express();

// Ensure DB connection for serverless requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.error('DB connection check failed:', err.message);
  }
  next();
});

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Root / Welcome Route
app.get('/', (req, res) => {
  if (req.accepts('html')) {
    res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>SAC Backend API</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
          body { background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; }
          .card { background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 32px; max-width: 600px; width: 100%; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
          .badge { display: inline-flex; align-items: center; gap: 6px; background: rgba(16, 185, 129, 0.15); color: #10b981; padding: 6px 12px; border-radius: 9999px; font-weight: 600; font-size: 13px; margin-bottom: 16px; }
          .dot { width: 8px; height: 8px; background: #10b981; border-radius: 50%; }
          h1 { font-size: 24px; font-weight: 800; margin-bottom: 8px; color: #ffffff; }
          p { color: #94a3b8; font-size: 14px; line-height: 1.6; margin-bottom: 20px; }
          .routes-list { background: #0f172a; border-radius: 10px; padding: 16px; border: 1px solid #334155; font-family: monospace; font-size: 13px; max-height: 220px; overflow-y: auto; }
          .route-item { color: #38bdf8; margin-bottom: 6px; }
          .footer { margin-top: 20px; font-size: 12px; color: #64748b; text-align: center; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="badge"><span class="dot"></span> Server Operational</div>
          <h1>Smart Academic Companion (SAC)</h1>
          <p>The backend REST API server is successfully deployed and running.</p>
          <div class="routes-list">
            <div class="route-item">GET  /api/health</div>
            <div class="route-item">POST /api/auth/login</div>
            <div class="route-item">POST /api/auth/register</div>
            <div class="route-item">GET  /api/users</div>
            <div class="route-item">GET  /api/departments</div>
            <div class="route-item">GET  /api/timetable</div>
            <div class="route-item">GET  /api/assignments</div>
            <div class="route-item">GET  /api/marks</div>
            <div class="route-item">GET  /api/attendance</div>
            <div class="route-item">GET  /api/events</div>
            <div class="route-item">GET  /api/doubts</div>
            <div class="route-item">GET  /api/documents</div>
            <div class="route-item">GET  /api/notifications</div>
          </div>
          <div class="footer">&copy; 2026 Smart Academic Companion. All rights reserved.</div>
        </div>
      </body>
      </html>
    `);
  } else {
    res.json({
      success: true,
      message: 'Smart Academic Companion API is running',
      version: '1.0.0',
      status: 'healthy',
      endpoints: '/api/health',
    });
  }
});

// Health check endpoints
app.get(['/health', '/api/health', '/api'], (req, res) => {
  res.json({
    success: true,
    message: 'SAC Backend API is operational',
    status: 'online',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/faculty-access', facultyAccessRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/marks', marksRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/doubts', doubtRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/chat', chatRoutes);

// Catch-all 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found. Please check API documentation.`,
  });
});

// Error handler (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (!process.env.VERCEL) {
  connectDB().finally(() => {
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  });
}

export default app;
