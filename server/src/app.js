// server/src/app.js  (showing the relevant section — keep your existing config)
import express from 'express';
import cors from 'cors';

import authRoutes from './modules/auth/auth.routes.js';
import taskRoutes from './modules/tasks/tasks.routes.js';       // updated
import projectRoutes from './modules/projects/projects.routes.js'; // NEW
import dashboardRoutes from './modules/dashboard/dashboard.routes.js'; // NEW
import adminRoutes from './modules/admin/admin.routes.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// API v1
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/projects', projectRoutes);                         // NEW
app.use('/api/v1/projects/:projectId/tasks', taskRoutes);           // CHANGED (was /api/v1/tasks)
app.use('/api/v1/projects/:projectId/dashboard', dashboardRoutes);  // project-scoped dashboard
app.use('/api/v1/dashboard', dashboardRoutes);                      // global dashboard
app.use('/api/v1/admin', adminRoutes);

// Central error handler (keep your existing one)
app.use((err, _req, res, _next) => {
  if (err.name === 'ZodError') {
    return res.status(400).json({ error: 'Validation error', details: err.errors });
  }
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
});

export default app;