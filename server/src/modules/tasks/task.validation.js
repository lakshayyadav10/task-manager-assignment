import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(120),
    description: z.string().max(1000).optional().default(""),
    status: z.enum(["todo", "in-progress", "done"]).optional().default("todo"),
    priority: z.enum(["low", "medium", "high"]).optional().default("medium")
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

export const updateTaskSchema = z.object({
  body: z
    .object({
      title: z.string().min(2).max(120).optional(),
      description: z.string().max(1000).optional(),
      status: z.enum(["todo", "in-progress", "done"]).optional(),
      priority: z.enum(["low", "medium", "high"]).optional()
    })
    .refine((value) => Object.keys(value).length > 0, "At least one field is required"),
  params: z.object({ id: objectId }),
  query: z.object({}).optional()
});

export const taskIdSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: objectId }),
  query: z.object({}).optional()
});
