// server/src/modules/tasks/tasks.controller.js
import { TaskModel } from './tasks.model.js';
import { z } from 'zod';

const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().default(''),
  priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
  status: z.enum(['todo', 'in_progress', 'done']).optional().default('todo'),
  dueDate: z.string().datetime({ offset: true }).optional().nullable(),
  assignedTo: z.string().optional().nullable(),
});

const updateTaskSchema = createTaskSchema.partial();

// GET /api/v1/projects/:projectId/tasks
export async function listTasks(req, res, next) {
  try {
    const { projectId } = req.params;
    const isAdmin = req.projectRole === 'admin';

    // Members only see tasks assigned to them; admins see all project tasks
    const filter = { projectId };
    if (!isAdmin) filter.assignedTo = req.user._id;

    const tasks = await TaskModel.find(filter)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ dueDate: 1, createdAt: -1 });

    res.json({ tasks });
  } catch (err) {
    next(err);
  }
}

// POST /api/v1/projects/:projectId/tasks — admin only
export async function createTask(req, res, next) {
  try {
    const data = createTaskSchema.parse(req.body);
    const task = await TaskModel.create({
      ...data,
      projectId: req.params.projectId,
      createdBy: req.user._id,
    });
    await task.populate(['assignedTo', 'createdBy']);
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
}

// GET /api/v1/projects/:projectId/tasks/:id
export async function getTask(req, res, next) {
  try {
    const task = await TaskModel.findOne({
      _id: req.params.id,
      projectId: req.params.projectId,
    })
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    if (!task) return res.status(404).json({ error: 'Task not found' });

    // Members can only access their assigned tasks
    if (
      req.projectRole === 'member' &&
      task.assignedTo?._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ task });
  } catch (err) {
    next(err);
  }
}

// PUT /api/v1/projects/:projectId/tasks/:id
export async function updateTask(req, res, next) {
  try {
    const task = await TaskModel.findOne({
      _id: req.params.id,
      projectId: req.params.projectId,
    });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const isAdmin = req.projectRole === 'admin';

    // Members can only update status on their own tasks — nothing else
    if (!isAdmin) {
      if (task.assignedTo?.toString() !== req.user._id.toString()) {
        return res.status(403).json({ error: 'Access denied' });
      }
      const { status } = updateTaskSchema.pick({ status: true }).parse(req.body);
      task.status = status ?? task.status;
      await task.save();
      return res.json({ task });
    }

    // Admin can update everything
    const data = updateTaskSchema.parse(req.body);
    Object.assign(task, data);
    await task.save();
    await task.populate(['assignedTo', 'createdBy']);
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/v1/projects/:projectId/tasks/:id — admin only
export async function deleteTask(req, res, next) {
  try {
    const task = await TaskModel.findOneAndDelete({
      _id: req.params.id,
      projectId: req.params.projectId,
    });
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/v1/projects/:projectId/tasks/:id/assign — admin only
export async function assignTask(req, res, next) {
  try {
    const { userId } = z.object({ userId: z.string() }).parse(req.body);

    // Verify the target user is a project member
    const isMember = req.project.members.some(
      (m) => m.user.toString() === userId
    );
    if (!isMember)
      return res.status(400).json({ error: 'User is not a project member' });

    const task = await TaskModel.findOneAndUpdate(
      { _id: req.params.id, projectId: req.params.projectId },
      { assignedTo: userId },
      { new: true }
    ).populate('assignedTo', 'name email');

    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ task });
  } catch (err) {
    next(err);
  }
}
