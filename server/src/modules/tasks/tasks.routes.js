
// server/src/modules/tasks/tasks.routes.js
import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import {
  requireProjectMember,
  requireProjectAdmin,
} from '../../middleware/projectRole.js';
import {
  listTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
  assignTask,
} from './tasks.controller.js';

// Merged under /api/v1/projects/:projectId/tasks in app.js
const router = Router({ mergeParams: true }); // mergeParams lets us read :projectId

router.use(authenticate);
router.use(requireProjectMember); // every task route requires project membership

router.get('/', listTasks);
router.post('/', requireProjectAdmin, createTask);           // admin only
router.get('/:id', getTask);
router.put('/:id', updateTask);                              // role-checked inside controller
router.delete('/:id', requireProjectAdmin, deleteTask);      // admin only
router.patch('/:id/assign', requireProjectAdmin, assignTask); // admin only

export default router;

