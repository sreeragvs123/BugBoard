# BugBoard

A full-stack bug and issue tracker with a Kanban workflow, built with the MERN stack (MongoDB, Express, React, Node.js).

BugBoard helps small teams manage bugs, tasks, and feature requests in one place. Users create projects, log issues with a status and priority, assign them to teammates, discuss them in comments, and move them across a Kanban board as work progresses.

> **Status:** work in progress. Sections marked `TODO` are filled in as features are completed.

---

## Problem Statement

When a team has no shared tracker, bugs get lost across chats, emails, and memory. Nobody knows who is fixing what, urgent bugs get buried under minor ones, and the discussion around a bug is scattered. BugBoard gives the team one place to see every issue, who owns it, how urgent it is, and where it stands.

## Features

- User registration and login with JWT authentication
- Create and manage projects with member access control
- Create, edit, delete, and list issues (bug, task, feature)
- Issue priority, status, assignee, and due date
- Kanban board view grouped by status
- Comments on issues
- Filter and search issues by status, priority, assignee, or keyword
- Request validation and centralized error handling

`TODO:` update this list so it matches exactly what is implemented. Remove anything that is not working.

## Tech Stack

| Layer | Technology |
|---|---|
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express.js |
| Frontend | React (Vite), React Router, Axios |
| Auth | JWT, bcryptjs |
| Validation | Zod |
| Testing | Jest, Supertest, mongodb-memory-server |

## Architecture

```
BugBoard/
├── backend/
│   ├── server.js            # entry point: loads env, connects DB, starts server
│   ├── src/
│   │   ├── app.js           # Express app, middleware, route mounting
│   │   ├── config/          # database connection
│   │   ├── models/          # Mongoose schemas (User, Project, Issue, Comment)
│   │   ├── routes/          # URL -> controller mapping
│   │   ├── controllers/     # request/response handling
│   │   ├── services/        # business logic and database queries
│   │   ├── middleware/      # auth, project access, validation, error handler
│   │   ├── validators/      # Zod request schemas
│   │   └── utils/           # ApiError, asyncHandler
│   └── tests/               # API tests
└── frontend/
    └── src/
        ├── api/             # all HTTP calls (Axios)
        ├── context/         # auth state
        ├── hooks/
        ├── components/      # common, board, issues
        ├── pages/           # Login, Register, Projects, ProjectBoard, IssueDetail
        ├── routes/          # protected route wrapper
        └── utils/           # shared constants
```

**Request flow:** `route -> middleware (auth, validation, access check) -> controller -> service -> model`. Errors are passed to one central error handler so every error response has the same shape.

`TODO:` add a short note on the data model (which relationships are referenced and which are embedded, and why).

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm
- A MongoDB database (local installation or a free MongoDB Atlas cluster)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd BugBoard
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` using `.env.example` as a template:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/bugboard
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Set up the frontend

```bash
cd ../frontend
npm install
```

Create a `.env` file in `frontend/`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Run the application

Start the backend (from `backend/`):

```bash
npm run dev
```

Start the frontend (from `frontend/`, in a second terminal):

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### Run the tests

```bash
cd backend
npm test
```

## API Overview

`TODO:` fill in as endpoints are built.

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Log in and receive a JWT | No |
| GET | `/api/projects` | List the user's projects | Yes |
| POST | `/api/projects` | Create a project | Yes |
| GET | `/api/projects/:projectId/issues` | List issues in a project | Yes |
| POST | `/api/projects/:projectId/issues` | Create an issue | Yes |
| PATCH | `/api/issues/:issueId` | Update an issue (including status) | Yes |
| DELETE | `/api/issues/:issueId` | Delete an issue | Yes |
| POST | `/api/issues/:issueId/comments` | Add a comment | Yes |

## Screenshots

`TODO:` add screenshots or a short demo recording (login, project list, Kanban board, issue detail).

## Testing

`TODO:` describe what is covered (for example: auth flow, issue CRUD, project access checks) and how to run it.

## Known Limitations

`TODO:` be specific and honest. Examples to adapt:

- No real-time updates; the board needs a refresh to show other users' changes
- No file attachments or email notifications
- Basic role model (owner and member only)

## Future Improvements

- Drag-and-drop on the Kanban board
- Activity log per issue
- Notifications
- Real-time updates

---

## AI Development Experience (Code0)

This project was developed with the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) as the AI development tool. Below are specific tasks where I used it, what I verified myself, and the outcome.

`TODO:` write 3 to 5 entries as you build, in your own words. Use this format for each:

### 1. `<Task name>`

- **What I asked Code0:** the prompt or goal
- **How it helped:** what it produced or explained
- **What I verified independently:** how I checked it (ran it, read the code, tested edge cases, compared with docs)
- **Outcome:** what was kept, what I changed, and why

Suggested areas: schema design, validation middleware, debugging an API error, refactoring into controller and service layers, writing tests.

---

## Author

`TODO:` your name, GitHub profile, and contact link.
