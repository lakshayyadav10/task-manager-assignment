// server/src/modules/dashboard/dashboard.routes.js
import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { getDashboard } from './dashboard.controller.js';

const router = Router();
router.use(authenticate);

// Global dashboard (admin only — sees all tasks across all projects)
router.get('/', getDashboard);

export default router;
