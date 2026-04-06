# Timekeeper (Full-Stack Employee Time Tracking + Task Management)

A modern SaaS-style web app for employee attendance and task logging.

## Tech Stack
- **Frontend:** React + Vite + Tailwind CSS + Chart.js
- **Backend:** Node.js + Express
- **Database:** SQLite (easy local setup; can be replaced with PostgreSQL)
- **Auth:** JWT-based login/register

## Features

### 1) Time Tracking Dashboard
- Day IN / Day OUT
- Lunch OUT / IN
- Break OUT / IN
- Auto-calculated total worked hours (break + lunch excluded)
- Real-time session timer

### 2) Time Actions with Flow Validation
- Start Day / End Day
- Start Lunch / End Lunch
- Start Break / End Break
- Enforced rules:
  - Cannot end before start
  - Only one active session at a time
  - Must start day first

### 3) Task Management
- Add/Edit/Delete tasks
- Task form fields:
  - Client dropdown
  - Project dropdown
  - Date picker
  - Hours input
  - Description textarea
- Task list and total task hours

### 4) Reports
- Filter by date range/client/project
- Total hours summary
- Breakdown chart
- CSV export

### 5) UI/UX
- Responsive dashboard layout
- Sidebar navigation (Dashboard, Tasks, Reports, Profile)
- Card-based UI + iconography + subtle interactions
- Dark mode support

## Project Structure

```txt
timekeeper/
  client/                   # React app
  server/                   # Express API + SQLite
  package.json              # workspace scripts
```

## Database Schema (SQLite)

- `users(id, name, email, password_hash, created_at)`
- `clients(id, name)`
- `projects(id, client_id, name)`
- `time_logs(id, user_id, event_type, timestamp)`
- `tasks(id, user_id, client_id, project_id, date, hours, description)`

Schema is initialized automatically on server start in `server/src/db.js`.

## Run Locally

### 1. Install dependencies
```bash
npm install
```

### 2. Configure backend env
```bash
cp server/.env.example server/.env
```

### 3. Start frontend + backend
```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:4000/api`

### 4. Production build (frontend)
```bash
npm run build
```

## API Highlights

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/time/today`
- `POST /api/time/action`
- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `GET /api/reports`
- `GET /api/reports/export.csv`

## Notes
- For simplicity, this implementation uses SQLite. To switch to PostgreSQL, replace the DB module and SQL adapter while preserving route contracts.
- Seeded demo clients/projects are inserted at startup.
