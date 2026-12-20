# TaskFlow Repository Guidance

## Project layout

- `client/` is an ES-module React 19 + Vite frontend.
- `server/` is a CommonJS Express 5 + Mongoose backend.
- The frontend calls the REST API directly at `http://localhost:5000/api/tasks`; the server does not proxy it.
- `server/server.js` loads `server/.env`, connects to MongoDB, mounts task routes, and starts the HTTP server.
- `server/models/Task.js` owns the MongoDB schema and validation.
- `server/routes/taskRoutes.js` owns the task CRUD handlers and response status behavior.
- `client/src/App.jsx` contains the application state, API calls, routing-by-state, task filtering/sorting, and dashboard/task/settings views.
- `client/src/App.css` contains the application layout and theme variables; `client/src/index.css` contains global/template styles.

## Setup and commands

Run frontend commands from `client/`:

```powershell
npm install
npm run dev
npm run build
npm run lint
npm run preview
npm run lint -- src/App.jsx
npm run lint -- src/App.jsx src/main.jsx
```

Vite is configured with the React plugin in `client/vite.config.js`. The default backend URL is fixed in `client/src/App.jsx`; change it in one place if API host/port configuration changes.

Run the backend from `server/`:

```powershell
npm install
node server.js
# or, if nodemon is installed locally:
npx nodemon server.js
```

Create `server/.env` for backend startup:

```dotenv
PORT=5000
MONGO_URI=<mongodb connection string>
```

`server/package.json` does not currently define a `dev` script despite the README mentioning `npm run dev`, and `npm test` is a placeholder that exits with an error. There is no test framework or test suite in the current repository; do not report a passing test command unless tests are added.

## API and data conventions

- API base: `/api/tasks`
- `GET /api/tasks`: newest tasks first
- `POST /api/tasks`: requires a nonblank `title`; valid priorities are `Low`, `Medium`, and `High`
- `PATCH /api/tasks/:id`: whitelist update fields to `title`, `description`, `priority`, `dueDate`, and `done`
- `DELETE /api/tasks/:id`: return 404 for an unknown task
- Task `_id` is the frontend identifier. JSON task fields also include Mongoose `createdAt`, `updatedAt`, `title`, `description`, `priority`, `dueDate`, and `done`.
- Preserve both API-side and client-side validation when changing task fields. Mongoose constraints include title 2–100 characters and description up to 500 characters.
- API errors are returned as JSON `{ "message": "..." }`; frontend mutation handlers already parse that shape before updating state.
- MongoDB ObjectId and date parsing failures should remain 400-level client errors where possible.

## Frontend conventions

- The app is intentionally a single-component implementation: keep page navigation in the `page` state and reuse the local `TaskList` component for Dashboard and My Tasks.
- API mutations update the existing `tasks` array optimally after a successful response; do not assume a full refetch.
- Filter states are `All`, `Pending`, and `Completed`; sort states are `newest`, `oldest`, and `dueDate`.
- Theme state is `light` or `dark` and persisted in `localStorage` under `taskflow-theme`. Theme CSS variables are scoped from `.app` and `.app.dark`.
- Priority display classes are derived with `task.priority.toLowerCase()` and must match `low`, `medium`, and `high` CSS classes.
- Due dates are ISO date strings in the form UI and Mongoose `Date` values in API responses. Overdue tasks are incomplete tasks whose due date precedes local start-of-day.
- Use current JSX and CSS patterns rather than adding a framework or state library solely for a local feature.

## Before finishing a change

- For frontend changes, run `npm run lint` and `npm run build` from `client/`.
- For API changes, verify the relevant route with a running MongoDB instance and `GET/POST/PATCH/DELETE` requests against `http://localhost:5000/api/tasks`.
- When changing task fields or validation, update both `server/models/Task.js`, `server/routes/taskRoutes.js`, and `client/src/App.jsx` together.
