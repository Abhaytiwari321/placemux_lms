# PlaceMux LMS

A role-based learning management system for placement training. Admins manage users and batches, instructors publish lectures and assignments, and students learn and submit work — each with their own dashboard.

**Stack:** React 19 · Vite · React Router 7 · Node.js · Express · MongoDB · Cloudinary

---

## Features

### Admin
- Create and manage users across all three roles
- Activate or deactivate accounts
- Manage batches
- Per-instructor permissions (publish assignments, lectures, resources, view students)

### Instructor
- Publish assignments with start and end dates, GitHub and live-link requirements
- Upload lecture videos (stored on Cloudinary)
- Share resources with a batch
- View students and review submissions with grades and feedback

### Student
- Batch-wise dashboard with progress charts
- Watch lectures and access resources
- Submit assignments with GitHub and live URLs
- Track grades and instructor feedback

---

## Tech stack

| Layer | Used |
| --- | --- |
| Frontend | React 19, Vite, React Router 7, Recharts, Framer Motion, React Quill |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB |
| Media | Cloudinary (video upload via multer-storage-cloudinary) |

---

## Project structure

    backend/
      models/      Mongoose schemas — User, Batch, Lecture, Assignment, Resource, Submission
      routes/      Express routers, one per resource
      utils/       Cloudinary configuration
      seed.js      Seeds the database with starter data
      server.js    App entry point

    frontend/
      src/
        context/   AuthContext — login, logout, session
        layouts/   DashboardLayout shared by all three roles
        pages/     admin/ · instructor/ · student/
        utils/

---

## Getting started

### Requirements

- Node.js 18 or newer
- A MongoDB database (local or Atlas)
- A Cloudinary account for video uploads

### Backend

    cd backend
    npm install

Create `backend/.env`:

    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    CLOUDINARY_CLOUD_NAME=your_cloud_name
    CLOUDINARY_API_KEY=your_api_key
    CLOUDINARY_API_SECRET=your_api_secret

Seed the database and start the server:

    node seed.js
    npm run dev

The API runs on `http://localhost:5000`.

### Frontend

    cd frontend
    npm install
    npm run dev

The app runs on `http://localhost:5173`.

---

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/users/login` | Authenticate a user |
| `GET` | `/api/users` | List users, optionally filtered by role |
| `PUT` | `/api/users/:id/toggle-status` | Activate or deactivate an account |
| `GET` `POST` `DELETE` | `/api/assignments` | Manage assignments |
| `GET` `POST` | `/api/submissions` | Student submissions and grading |
| `GET` `POST` | `/api/lectures` | Lecture content |
| `GET` `POST` | `/api/resources` | Shared resources |
| `GET` `POST` | `/api/batches` | Batch management |
| `POST` | `/api/upload/video` | Upload a lecture video to Cloudinary |
