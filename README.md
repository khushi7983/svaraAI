# SvaraAI Task & Project Management System

This project is a Task & Project Management System designed and implemented for SvaraAI, emphasizing clean, modular, and scalable code with a focus on beautiful UI/UX.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Setup Instructions](#setup-instructions)
- [API Endpoints](#api-endpoints)
- [Folder Structure](#folder-structure)
- [Unit Tests](#unit-tests)
- [Future Enhancements](#future-enhancements)

## Features

### Backend APIs
- User authentication (signup/login/logout) with JWT.
- Project management:
    - Create, list, delete projects.
- Task management:
    - Create, edit, delete tasks.
    - Fetch tasks by project.
    - Filters for status, priority, and deadline range.
    - Pagination for tasks.

### Frontend (Next.js 15 + Tailwind v4)
- Authentication pages: Signup & Login with form validation.
- Projects page: Create & list projects.
- Kanban board: For each project, with Todo, In Progress, Done columns, drag-and-drop tasks, and color-coded priorities.
- Task form modal: Add/edit task with validation (title, deadline, priority).
- Dashboard page: Summary of total projects, tasks by status (with Recharts), and overdue tasks.
- Responsive and modern UI.

## Tech Stack

**Backend:**
- Node.js
- Express.js
- MongoDB (via Mongoose)
- JSON Web Tokens (JWT) for authentication
- bcryptjs for password hashing
- dotenv for environment variables
- cors for cross-origin resource sharing
- Jest & Supertest for unit testing

**Frontend:**
- Next.js 15 (React.js framework)
- TailwindCSS v4
- TypeScript
- Recharts for data visualization
- @hello-pangea/dnd for drag-and-drop
- Axios for API calls

## Architecture

### Backend Architecture
The backend follows a modular architecture based on the Model-View-Controller (MVC) pattern, adapted for APIs:
- **`models/`**: Defines Mongoose schemas for User, Project, and Task, interacting directly with MongoDB.
- **`controllers/`**: Contains the business logic for handling requests, interacting with services and models.
- **`routes/`**: Defines API endpoints and maps them to respective controller functions.
- **`middleware/`**: Houses functions like `authMiddleware` for protecting routes and handling authentication.
- **`utils/`**: Contains utility functions, such as `generateToken` for JWT creation.
- **`config/`**: Holds database connection logic.
- **`tests/`**: Contains unit tests for API endpoints.

This separation ensures maintainability, scalability, and adherence to SOLID and DRY principles.

### Frontend Architecture
The frontend is built with Next.js 15, leveraging its App Router for structured routing. Key architectural choices include:
- **`src/app/`**: Standard Next.js App Router for page-based routing.
- **`src/components/`**: Houses reusable UI components (Button, Input, Modal, Card, TaskCard) to promote DRY and maintain consistency.
- **`src/api/`**: Contains functions to interact with the backend APIs, centralizing API call logic and promoting a clean separation of concerns.
- **State Management**: Local React state is used for simplicity, with data fetching and updates handled via `useEffect` and direct API calls.

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- npm (v8 or higher)
- MongoDB (local installation or cloud service like MongoDB Atlas)

### 1. Clone the repository
```bash
git clone <your-repository-url>
cd svaraAI
```

### 2. Backend Setup

Navigate to the `backend` directory:
```bash
cd backend
```

Create a `.env` file in the `backend` directory and add the following environment variables:
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_strong_random_secret_string
MONGO_URI_TEST=your_mongodb_test_connection_string # Optional, for tests
```
- Replace `your_mongodb_connection_string` with your MongoDB connection string (e.g., `mongodb://localhost:27017/svaraai` or your MongoDB Atlas SRV string).
- Replace `a_strong_random_secret_string` with a complex, random string for JWT token signing.
- For `MONGO_URI_TEST`, provide a connection string to a separate test database to prevent data corruption during testing.

Install backend dependencies:
```bash
npm install
```

Start the backend server:
```bash
npm run server
# The server will run on http://localhost:5000
```

### 3. Frontend Setup

Navigate to the `frontend` directory:
```bash
cd ../frontend
```

Create a `.env.local` file in the `frontend` directory and add the following environment variable:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
- Ensure this URL matches the address where your backend API is running.

Install frontend dependencies:
```bash
npm install
```

Start the frontend development server:
```bash
npm run dev
# The frontend will run on http://localhost:3000
```

## API Endpoints

All backend API endpoints are prefixed with `/api`.

### User Authentication
- `POST /api/users/register`: Register a new user.
- `POST /api/users/login`: Authenticate a user and get a JWT token.

### Projects
- `POST /api/projects` (Private): Create a new project. Requires JWT in `Authorization: Bearer <token>` header.
- `GET /api/projects` (Private): Get all projects for the authenticated user. Requires JWT.
- `DELETE /api/projects/:id` (Private): Delete a project. Requires JWT.

### Tasks
- `POST /api/projects/:projectId/tasks` (Private): Create a new task for a specific project. Requires JWT.
- `GET /api/projects/:projectId/tasks` (Private): Get tasks for a specific project. Supports `status`, `priority`, `deadlineStart`, `deadlineEnd`, `page`, `limit` query parameters. Requires JWT.
- `PUT /api/tasks/:id` (Private): Update an existing task. Requires JWT.
- `DELETE /api/tasks/:id` (Private): Delete a task. Requires JWT.

## Folder Structure

```
svaraAI/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   └── taskRoutes.js
│   ├── tests/
│   │   └── task.test.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── projects/
│   │   │   │   ├── [projectId]/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── signup/
│   │   │   │   └── page.tsx
│   │   │   └── page.tsx
│   │   ├── api/
│   │   │   ├── projects.ts
│   │   │   └── tasks.ts
│   │   ├── components/
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── TaskCard.tsx
│   │   ├── globals.css
│   │   └── layout.tsx
│   ├── .env.local
│   ├── package.json
│   ├── next.config.mjs
│   ├── postcss.config.mjs
│   ├── tailwind.config.ts
│   └── tsconfig.json
└── README.md
```

## Unit Tests

One unit test is provided for the backend Task API using Jest and Supertest. To run the tests, ensure your `MONGO_URI_TEST` is configured in `backend/.env`.

Navigate to the `backend` directory and run:
```bash
npm test
```

## Future Enhancements

- Improved form validation with a library like `react-hook-form` and `yup`.
- Real-time updates for Kanban board using WebSockets.
- More comprehensive testing (integration, end-to-end).
- User profiles and roles.
- Advanced filtering and sorting options on the frontend.
- Dark mode toggle.
- Project collaboration features.
- CI/CD pipeline for automated deployments.

## Demo Video
[![Demo Video](https://drive.google.com/uc?export=view&id=16Abzrp83waJQKeD8zZuACLOA5w8f_l10)](https://drive.google.com/file/d/16Abzrp83waJQKeD8zZuACLOA5w8f_l10/view?usp=sharing)

