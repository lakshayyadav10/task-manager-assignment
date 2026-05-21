export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "Task Manager Assignment API",
    version: "1.0.0",
    description: "JWT auth, user/admin roles, task CRUD, validation, and centralized errors."
  },
  servers: [{ url: "http://localhost:5001" }],
  tags: [
    { name: "Auth" },
    { name: "Tasks" },
    { name: "Admin" }
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" }
    }
  },
  paths: {
    "/api/health": { get: { summary: "Health check", responses: { 200: { description: "API is running" } } } },
    "/api/v1/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register user",
        requestBody: { required: true, content: { "application/json": { example: { name: "Admin", email: "admin@example.com", password: "password123", role: "admin" } } } },
        responses: { 201: { description: "Registered" }, 409: { description: "Email exists" } }
      }
    },
    "/api/v1/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login and receive JWT",
        requestBody: { required: true, content: { "application/json": { example: { email: "admin@example.com", password: "password123" } } } },
        responses: { 200: { description: "Logged in" }, 401: { description: "Invalid credentials" } }
      }
    },
    "/api/v1/auth/me": {
      get: { tags: ["Auth"], summary: "Current user", security: [{ bearerAuth: [] }], responses: { 200: { description: "Current user" } } }
    },
    "/api/v1/tasks": {
      get: { tags: ["Tasks"], summary: "List own tasks; admins can see through task route too", security: [{ bearerAuth: [] }], responses: { 200: { description: "Task list" } } },
      post: {
        tags: ["Tasks"],
        summary: "Create task",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { example: { title: "Submit assignment", description: "Finish API and UI", status: "todo", priority: "high" } } } },
        responses: { 201: { description: "Task created" } }
      }
    },
    "/api/v1/tasks/{id}": {
      get: { tags: ["Tasks"], summary: "Get task by id", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true }], responses: { 200: { description: "Task" }, 404: { description: "Not found" } } },
      put: { tags: ["Tasks"], summary: "Update task", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true }], requestBody: { required: true, content: { "application/json": { example: { status: "done" } } } }, responses: { 200: { description: "Updated" } } },
      delete: { tags: ["Tasks"], summary: "Delete task", security: [{ bearerAuth: [] }], parameters: [{ name: "id", in: "path", required: true }], responses: { 200: { description: "Deleted" } } }
    },
    "/api/v1/admin/users": {
      get: { tags: ["Admin"], summary: "List users, admin only", security: [{ bearerAuth: [] }], responses: { 200: { description: "Users" }, 403: { description: "Forbidden" } } }
    },
    "/api/v1/admin/tasks": {
      get: { tags: ["Admin"], summary: "List all tasks, admin only", security: [{ bearerAuth: [] }], responses: { 200: { description: "All tasks" }, 403: { description: "Forbidden" } } }
    }
  }
};
