// server/src/modules/projects/projects.controller.js
import { ProjectModel } from './projects.model.js';
import { UserModel } from '../users/users.model.js';
import {
  createProjectSchema,
  updateProjectSchema,
  addMemberSchema,
} from './projects.schema.js';

// GET /api/v1/projects — list all projects the user belongs to
export async function listProjects(req, res, next) {
  try {
    const projects = await ProjectModel.find({
      'members.user': req.user._id,
    })
      .populate('createdBy', 'name email')
      .populate('members.user', 'name email');

    res.json({ projects });
  } catch (err) {
    next(err);
  }
}

// POST /api/v1/projects — create a project; caller becomes admin
export async function createProject(req, res, next) {
  try {
    const data = createProjectSchema.parse(req.body);

    const project = await ProjectModel.create({
      ...data,
      createdBy: req.user._id,
      members: [{ user: req.user._id, role: 'admin' }], // creator is always admin
    });

    await project.populate('createdBy', 'name email');
    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
}

// GET /api/v1/projects/:id — get one project (members only)
export async function getProject(req, res, next) {
  try {
    const project = await ProjectModel.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('members.user', 'name email');

    if (!project) return res.status(404).json({ error: 'Project not found' });

    const isMember = project.members.some(
      (m) => m.user._id.toString() === req.user._id.toString()
    );
    if (!isMember) return res.status(403).json({ error: 'Access denied' });

    res.json({ project });
  } catch (err) {
    next(err);
  }
}

// PUT /api/v1/projects/:id — update (project admin only — enforced by middleware)
export async function updateProject(req, res, next) {
  try {
    const data = updateProjectSchema.parse(req.body);
    const project = await ProjectModel.findByIdAndUpdate(req.params.id, data, {
      new: true,
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json({ project });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/v1/projects/:id — delete (project admin only)
export async function deleteProject(req, res, next) {
  try {
    await ProjectModel.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted' });
  } catch (err) {
    next(err);
  }
}

// POST /api/v1/projects/:id/members — add a member (project admin only)
export async function addMember(req, res, next) {
  try {
    const { userId, role } = addMemberSchema.parse(req.body);

    const user = await UserModel.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const project = await ProjectModel.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const alreadyMember = project.members.some(
      (m) => m.user.toString() === userId
    );
    if (alreadyMember)
      return res.status(409).json({ error: 'User is already a member' });

    project.members.push({ user: userId, role });
    await project.save();
    await project.populate('members.user', 'name email');

    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/v1/projects/:id/members/:userId — remove a member (project admin only)
export async function removeMember(req, res, next) {
  try {
    const project = await ProjectModel.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    // Prevent removing the last admin
    const remaining = project.members.filter(
      (m) => m.user.toString() !== req.params.userId
    );
    const hasAdmin = remaining.some((m) => m.role === 'admin');
    if (!hasAdmin)
      return res.status(400).json({ error: 'Cannot remove the last admin' });

    project.members = remaining;
    await project.save();
    res.json({ message: 'Member removed', project });
  } catch (err) {
    next(err);
  }
}
