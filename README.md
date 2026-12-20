
# TaskFlow – Task Management Application

TaskFlow is a MERN stack task management application that helps users create, manage, organize and track their daily tasks.

## Technologies Used
- MongoDB
- Express.js
- React.js
- Node.js
- CSS

## Features
- Add, edit and delete tasks
- Add task descriptions and due dates
- Set task priorities
- Mark tasks as completed or pending
- Filter and sort tasks
- Dashboard with task statistics
- Dark mode and light mode
- Theme preference saved across refreshes
- Backend API with validation and error handling

## Project Structure
- client – React frontend
- server – Node.js and Express backend

## Setup

### Backend
1. Open the server folder.
2. Run `npm install`.
3. Create a `.env` file with:
   - PORT=5000
   - MONGO_URI=your_mongodb_connection_string
4. Run `npm run dev`.

### Frontend
1. Open the client folder.
2. Run `npm install`.
3. Run `npm run dev`.

## API Endpoints
- GET /api/tasks – Get all tasks
- POST /api/tasks – Create a task
- PATCH /api/tasks/:id – Update a task
- DELETE /api/tasks/:id – Delete a task

## Screenshots

### Dashboard
![TaskFlow Dashboard](todoss/dashboard.png)

### My Tasks
![My Tasks](todoss/my-tasks.png)

### Add Task
![Add Task](todoss/add-task.png)

### Dark Mode
![Dark Mode](todoss/dark-mode.png)

### Light Mode
![Light Mode](todoss/light-mode.png)
