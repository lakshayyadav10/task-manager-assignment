// server/src/middleware/projectRole.js
import { ProjectModel } from '../modules/projects/projects.model.js';

// Attaches req.project and checks the caller is an admin of that project.
// Use after authenticate middleware.
export async function requireProjectAdmin(req, res, next) {
  try {
    const project = await ProjectModel.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const membership = project.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    );

    if (!membership || membership.role !== 'admin') {
      return res.status(403).json({ error: 'Project admin access required' });
    }

    req.project = project; // attach for use in controller
    next();
  } catch (err) {
    next(err);
  }
}

// Checks the caller is at least a member of the project (any role).
export async function requireProjectMember(req, res, next) {
  try {
    const project = await ProjectModel.findById(
      req.params.projectId || req.params.id
    );
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const membership = project.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    );

    if (!membership) {
      return res.status(403).json({ error: 'Project membership required' });
    }

    req.project = project;
    req.projectRole = membership.role; // 'admin' or 'member'
    next();
  } catch (err) {
    next(err);
  }
}
