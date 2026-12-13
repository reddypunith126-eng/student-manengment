# Student Management REST API + React Dashboard

Express API and React dashboard with JWT authentication and SQLite persistence. SQLite runs in-process, so no database server or MongoDB installation is required.

## Run locally

1. Install Node.js 20 or newer.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and set `JWT_SECRET` to a long random value (32+ characters). `SQLITE_PATH` is optional; by default the database is created at `data/student-management.sqlite`.
4. Start the API and frontend:

   ```bash
   npm run dev
   ```

5. Open http://localhost:5173 and create an account.

The database file and its parent directory are created automatically. The frontend proxies `/api` requests to `http://localhost:5000`.

## API routes

All student routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API and SQLite health |
| POST | `/api/auth/register` | Create user |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Current user |
| GET | `/api/students` | List students |
| GET | `/api/students/:id` | Get one student |
| POST | `/api/students` | Create student |
| PUT | `/api/students/:id` | Update student fields |
| PATCH | `/api/students/:id` | Partially update student |
| DELETE | `/api/students/:id` | Delete student (204) |

List query examples:
- `/api/students?page=1&limit=10`
- `/api/students?search=Ravi`
- `/api/students?sort=marks.score&order=desc`
- `/api/students?isActive=true`

## Deployment

The Vercel serverless API route remains available, but its filesystem is ephemeral and cannot provide durable SQLite storage. Deploy this SQLite version to a host with a persistent writable filesystem, and set `SQLITE_PATH` to a writable location. No MongoDB configuration is used.

Keep `.env` and the SQLite database file private. Restrict `CLIENT_URL` to your deployed frontend origin in production.
