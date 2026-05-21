// server/src/modules/dashboard/dashboard.controller.js
import { TaskModel } from '../tasks/tasks.model.js';
import { ProjectModel } from '../projects/projects.model.js';

// GET /api/v1/dashboard  (or  /api/v1/projects/:projectId/dashboard for project-scoped)
export async function getDashboard(req, res, next) {
  try {
    const { projectId } = req.params;

    // Build the base match — scope to project if projectId provided
    const baseMatch = projectId ? { projectId: new (await import('mongoose')).default.Types.ObjectId(projectId) } : {};

    const now = new Date();

    const [statusAgg, userAgg, overdueAgg, totalAgg] = await Promise.all([
      // Tasks grouped by status
      TaskModel.aggregate([
        { $match: baseMatch },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),

      // Tasks grouped by assignedTo user
      TaskModel.aggregate([
        { $match: { ...baseMatch, assignedTo: { $ne: null } } },
        { $group: { _id: '$assignedTo', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user',
          },
        },
        { $unwind: '$user' },
        {
          $project: {
            _id: 0,
            userId: '$_id',
            name: '$user.name',
            email: '$user.email',
            taskCount: '$count',
          },
        },
        { $sort: { taskCount: -1 } },
      ]),

      // Overdue: dueDate is in the past and status is not 'done'
      TaskModel.find({
        ...baseMatch,
        dueDate: { $lt: now, $ne: null },
        status: { $ne: 'done' },
      })
        .populate('assignedTo', 'name email')
        .populate('projectId', 'name')
        .sort({ dueDate: 1 })
        .limit(50),

      // Total count
      TaskModel.countDocuments(baseMatch),
    ]);

    // Normalise status aggregation into a flat object
    const byStatus = { todo: 0, in_progress: 0, done: 0 };
    statusAgg.forEach(({ _id, count }) => {
      byStatus[_id] = count;
    });

    res.json({
      total: totalAgg,
      byStatus,
      byUser: userAgg,
      overdue: {
        count: overdueAgg.length,
        tasks: overdueAgg,
      },
    });
  } catch (err) {
    next(err);
  }
}
