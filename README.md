# Task Manager REST API Assignment

Scalable REST API with authentication, role-based access control, task CRUD, validation, centralized error handling, OpenAPI documentation, MongoDB schema, and a React UI for testing.

## Tech Stack

- Backend: Node.js, Express.js, MongoDB, Mongoose
- Auth: Password hashing with Node `crypto.scrypt`, custom HMAC-SHA256 JWT implementation
- Validation: Zod
- Docs: OpenAPI JSON at `/api-docs.json` and docs page at `/api-docs`
- Frontend: React.js with Vite
- Optional deployment helper: Docker Compose for MongoDB

## Features

- User registration and login
- Passwords stored as salted hashes
- JWT protected APIs
- Roles: `user` and `admin`
- Users can manage their own tasks
- Admin can view all users and all tasks
- API versioning under `/api/v1`
- Request validation and input sanitization
- Centralized JSON error responses
- Simple React UI with success/error messages

## Project Structure

```txt
task-manager-assignment/
  server/
    src/
      config/
      docs/
      middleware/
      modules/
        admin/
        auth/
        tasks/
        users/
      utils/
      app.js
      server.js
  client/
    src/
      main.jsx
      styles.css
  docker-compose.yml
```

## Setup

Install dependencies from the assignment folder:

```bash
npm install
```

Create backend environment file:

```powershell
Copy-Item server\.env.example server\.env
```

Start MongoDB:

```bash
docker compose up -d
```

Start backend and frontend together:

```bash
npm run dev
```

Open:

- Frontend: http://localhost:5173
- API health: http://localhost:5001/api/health
- API docs: http://localhost:5001/api-docs
- OpenAPI JSON: http://localhost:5001/api-docs.json

## Environment Variables

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/task_manager_assignment
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

## Main API Endpoints

### Auth

```txt
POST /api/v1/auth/register
POST /api/v1/auth/login
GET  /api/v1/auth/me
```

### Tasks

```txt
GET    /api/v1/tasks
POST   /api/v1/tasks
GET    /api/v1/tasks/:id
PUT    /api/v1/tasks/:id
DELETE /api/v1/tasks/:id
```

### Admin

```txt
GET /api/v1/admin/users
GET /api/v1/admin/tasks
```

## Sample Users

Register from the UI or API. For quick testing, choose the role while registering:

```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "password123",
  "role": "admin"
}
```

```json
{
  "name": "Normal User",
  "email": "user@example.com",
  "password": "password123",
  "role": "user"
}
```

## Example Requests

Register:

```bash
curl -X POST http://localhost:5001/api/v1/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Admin User\",\"email\":\"admin@example.com\",\"password\":\"password123\",\"role\":\"admin\"}"
```

Login:

```bash
curl -X POST http://localhost:5001/api/v1/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@example.com\",\"password\":\"password123\"}"
```

Create task:

```bash
curl -X POST http://localhost:5001/api/v1/tasks ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer YOUR_TOKEN" ^
  -d "{\"title\":\"Submit assignment\",\"description\":\"Finish and submit project\",\"priority\":\"high\"}"
```

## Security Notes

- Passwords are never stored in plain text.
- JWTs are signed with a server-side secret.
- Protected routes require `Authorization: Bearer <token>`.
- Admin APIs are guarded by role middleware.
- Input is sanitized to reduce NoSQL operator injection risk.
- Zod validates request bodies and route params.
- Central error handling avoids leaking implementation details in production.

For this assignment UI, JWT is stored in `localStorage` for quick testing. In production, a stronger approach is HttpOnly, Secure, SameSite cookies with CSRF protection.

## Submission Checklist

- Register and login work
- User can create, read, update, and delete own tasks
- Admin can access `/api/v1/admin/users` and `/api/v1/admin/tasks`
- Non-admin receives `403` on admin routes
- Swagger/OpenAPI docs are available
- README includes setup, endpoints, and security explanation
