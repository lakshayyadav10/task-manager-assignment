import { User } from "../users/user.model.js";
import { Task } from "../tasks/tasks.model.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select("-passwordHash").sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, data: { users } });
});

export const listAllTasks = asyncHandler(async (_req, res) => {
  const tasks = await Task.find().sort({ createdAt: -1 }).populate("owner", "name email role");
  res.json({ success: true, count: tasks.length, data: { tasks } });
});
