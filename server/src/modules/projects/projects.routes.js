// server/src/modules/projects/projects.routes.js
import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js'; // existing JWT middleware
import { requireProjectAdmin } from '../../middleware/projectRole.js'; // new — Step 8
import {
  listProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} from './projects.controller.js';

const router = Router();

// All project routes require a valid JWT
router.use(authenticate);

router.get('/', listProjects);
router.post('/', createProject);
router.get('/:id', getProject);
router.put('/:id', requireProjectAdmin, updateProject);     // admin only
router.delete('/:id', requireProjectAdmin, deleteProject);  // admin only
router.post('/:id/members', requireProjectAdmin, addMember);         // admin only
router.delete('/:id/members/:userId', requireProjectAdmin, removeMember); // admin only

export default router;