# Task Management System

A secure, full-stack task management application built with **NestJS**, **Angular**, and **TypeORM**. This system features role-based access control (RBAC), JWT authentication, and a modern, responsive user interface.

---

## What This Project Does

This is a complete task management system where:
- **Users can create, edit, and organize tasks** with drag-and-drop functionality
- **Different users have different permissions** (Owner, Admin, Viewer)
- **Organizations can have hierarchies** (parent and child organizations)
- **Everything is secure** with JWT authentication
- **All actions are logged** for audit trails

Think of it like Trello or Asana, but with built-in security and access control!

---

## Key Features

### Security Features
- **Real JWT Authentication** - Not mock auth! Every request is verified
- **Role-Based Access Control** - Three roles with different permissions:
  - **Owner**: Can do everything
  - **Admin**: Can manage tasks in their organization
  - **Viewer**: Can only read tasks
- **Password Hashing** - All passwords are encrypted with bcrypt
- **Organization Hierarchy** - Users can access parent organization data

### Task Management
- **Create, Read, Update, Delete** tasks
- **Drag-and-drop** to reorder tasks
- **Filter by status** (To Do, In Progress, Done)
- **Filter by category** (Work, Personal)
- **Search** across task titles and descriptions
- **Real-time updates** when tasks change

### User Interface
- **Modern, clean design** with TailwindCSS
- **Fully responsive** - works on mobile, tablet, and desktop
- **Dark/light task cards** with status indicators
- **Smooth animations** and hover effects
- **Easy-to-use modals** for creating and editing tasks

### Audit & Monitoring
- **Every action is logged** (who did what, when)
- **Audit log viewer** for Owners and Admins
- **IP address tracking** for security
- **Timestamped records** of all changes

---

## How It's Built

### Architecture Overview

This is a **monorepo** (one repository with multiple apps) using **NX**:
```
📁 Project Root
├── 📁 apps/
│   ├── 📁 api/              ← Backend (NestJS)
│   └── 📁 dashboard/        ← Frontend (Angular)
├── 📁 libs/
│   ├── 📁 data/            ← Shared types and interfaces
│   └── 📁 auth/            ← Reusable security logic
```

**Why this structure?**
- **Shared code** between frontend and backend (no duplication!)
- **Easy to maintain** - change types in one place
- **Scalable** - add new apps or libraries easily

### Technology Stack

**Backend:**
- **NestJS** - Modern Node.js framework (like Express but better organized)
- **TypeORM** - Database management (works with SQLite and PostgreSQL)
- **JWT** - Secure token-based authentication
- **bcrypt** - Password encryption
- **SQLite** - Database (easy to set up, no installation needed)

**Frontend:**
- **Angular 17** - Powerful frontend framework
- **TailwindCSS** - Modern styling (utility-first CSS)
- **Angular CDK** - Drag-and-drop functionality
- **RxJS** - Reactive programming (handles async operations)

**Testing:**
- **Jest** - Unit and integration tests
- **Supertest** - API endpoint testing

---

## Database Design

### Entity Relationship Diagram
```
Organizations
├── id (Primary Key)
├── name
└── parentId (Self-reference for hierarchy)
    ↓
Users
├── id (Primary Key)
├── email (Unique)
├── password (Hashed)
├── firstName
├── lastName
├── role (owner/admin/viewer)
└── organizationId → Organizations
    ↓
Tasks
├── id (Primary Key)
├── title
├── description
├── status (todo/in_progress/done)
├── category (work/personal)
├── order (for drag-and-drop)
├── organizationId → Organizations
└── createdById → Users

AuditLogs
├── id (Primary Key)
├── userId → Users
├── action (create/read/update/delete)
├── resource (task/user/etc.)
├── resourceId
├── ipAddress
└── timestamp
```

### How the Hierarchy Works
```
Acme Corporation (Parent Org)
  └── Engineering Department (Child Org)
      └── Users in Engineering can see:
          - Their own tasks
          - Tasks from Acme Corporation (parent)
```

---

## Access Control Explained

### Permission Matrix

| Action              | Owner     | Admin         | Viewer |
|--------             |-------    |-------        |--------|
| **Create Tasks**    | All orgs  | Own org       | No |
| **Read Tasks**      | All orgs  | Own + parent  | Own + parent |
| **Update Tasks**    | All orgs  | Own org       | No |
| **Delete Tasks**    | All orgs  | Own org       | No |
| **View Audit Logs** | yes       | yes           | No |
| **Manage Users**    | yes       | No            | No |

### How It Works Under the Hood

1. **User logs in** → Backend generates JWT token
2. **Token contains**: User ID, email, role, organization ID
3. **Every request** → Token is checked by guards
4. **Permissions checked** → Based on role and organization
5. **Action allowed/denied** → Based on permission matrix

**Example:**
- Admin tries to delete a task in their org → Allowed
- Admin tries to delete a task in another org → Denied
- Viewer tries to create a task → Denied

---

## Getting Started

### Prerequisites

Before you begin, make sure you have:
- **Node.js** (version 18 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** - [Download here](https://git-scm.com/)

### Installation Steps

**1. Clone the repository**
```bash
git clone https://github.com/yourusername/your-repo-name.git
cd your-repo-name
```

**2. Install dependencies**
```bash
npm install
```
*This will take 5-10 minutes the first time. Grab a coffee! ☕*

**3. Set up environment variables**

Create a file called `.env` in `apps/api/` folder:
```bash
# Copy the example file
cp apps/api/.env.example apps/api/.env
```

Edit `apps/api/.env` and add:
```env
# Database
DATABASE_TYPE=sqlite
DATABASE_NAME=database.sqlite

# JWT Secret (IMPORTANT: Change this to a random string!)
JWT_SECRET=your-super-secret-key-minimum-32-characters-long
JWT_EXPIRES_IN=24h

# Server
PORT=3333
NODE_ENV=development
```

**Important:** Change `JWT_SECRET` to a random string! Never use the default in production.

**4. Start the backend**
```bash
npm run start:api
# or
nx serve api
```

You should see:
```
Database seeded successfully!
Test accounts:
  Owner:  owner@acme.com / password123
  Admin:  admin@acme.com / password123
  Viewer: viewer@acme.com / password123
Application is running on: http://localhost:3333/api
```

**5. Start the frontend** (in a new terminal)
```bash
npm run start:dashboard
# or
nx serve dashboard
```

You should see:
```
Compiled successfully
Local:   http://localhost:4200/
```

**6. Open your browser**

Go to **http://localhost:4200** and you'll see the login page!

---

## Testing the Application

### Quick Test (2 minutes)

**1. Login as Admin**
- Email: `admin@acme.com`
- Password: `password123`

**2. Create a Task**
- Click "New Task" button
- Fill in:
  - Title: "Test my first task"
  - Description: "This is a test"
  - Status: "To Do"
  - Category: "Work"
- Click "Create"

**3. Try Different Actions**
- Edit the task (click pencil icon)
- Drag it to reorder
- Change status (use dropdown)
- Filter by status
- Search for tasks

**4. Test Viewer Permissions**
- Logout (click Logout button)
- Login as Viewer: `viewer@acme.com` / `password123`
- Try to create a task → Should show error!
- Can still view tasks

---

## API Documentation

### Base URL
```
http://localhost:3333/api
```

### Authentication Endpoints

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "admin@acme.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "admin@acme.com",
    "firstName": "Jane",
    "lastName": "Admin",
    "role": "admin",
    "organizationId": "uuid"
  },
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Get Profile
```http
GET /auth/profile
Authorization: Bearer YOUR_JWT_TOKEN
```

### Task Endpoints

#### Create Task
```http
POST /tasks
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "title": "Complete project",
  "description": "Finish the task management system",
  "status": "todo",
  "category": "work"
}
```

#### Get All Tasks
```http
GET /tasks
Authorization: Bearer YOUR_JWT_TOKEN
```

**With filters:**
```http
GET /tasks?status=todo&category=work&search=project
```

#### Update Task
```http
PUT /tasks/:id
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "status": "in_progress",
  "title": "Updated title"
}
```

#### Delete Task
```http
DELETE /tasks/:id
Authorization: Bearer YOUR_JWT_TOKEN
```

#### Reorder Tasks
```http
POST /tasks/reorder
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "ids": ["task-id-1", "task-id-2", "task-id-3"]
}
```

### Audit Log Endpoints

#### Get Audit Logs (Owner/Admin only)
```http
GET /audit-log
Authorization: Bearer YOUR_JWT_TOKEN
```

**With filters:**
```http
GET /audit-log?resource=task&limit=50
```

---

## Running Tests

### Backend Tests
```bash
# Run all backend tests
nx test api

# With coverage report
nx test api --coverage

# Watch mode (auto-runs on file changes)
nx test api --watch
```

### Frontend Tests
```bash
# Run all frontend tests
nx test dashboard

# With coverage report
nx test dashboard --coverage

# Watch mode
nx test dashboard --watch
```

### Test Coverage Goals
- Backend: > 80% coverage ✅
- Frontend: > 75% coverage ✅
- Guards & Security: > 90% coverage ✅

---

## Troubleshooting

### "Cannot connect to database"
**Problem:** Backend can't find SQLite database

**Solution:**
```bash
# Delete the database and restart
rm database.sqlite
nx serve api
```

### "Unauthorized" errors on every request
**Problem:** JWT token not being sent or invalid

**Solution:**
1. Open browser DevTools (F12)
2. Go to Application tab → Local Storage
3. Check if `access_token` exists
4. If not, logout and login again
5. Clear browser cache if still having issues

### Frontend can't connect to backend
**Problem:** CORS or backend not running

**Solution:**
1. Make sure backend is running on port 3333
2. Check `apps/dashboard/src/app/services/*.service.ts` - URL should be `http://localhost:3333/api`
3. Backend CORS is enabled by default in development

### "Module not found" errors
**Problem:** Dependencies not installed correctly

**Solution:**
```bash
# Delete and reinstall
rm -rf node_modules package-lock.json
npm install

# Or use this shortcut
npm run fresh-start
```

### Tests failing
**Problem:** Test dependencies or stale cache

**Solution:**
```bash
# Clear NX cache
nx reset

# Rebuild
nx build api --skip-nx-cache
nx build dashboard --skip-nx-cache

# Run tests again
nx test api
```

---

## Deployment Guide

### Backend Deployment (Production)

**1. Update environment variables**
```env
NODE_ENV=production
JWT_SECRET=use-a-very-strong-random-secret-here
DATABASE_TYPE=postgresql  # Switch from SQLite
DATABASE_HOST=your-db-host
DATABASE_PORT=5432
DATABASE_NAME=taskmanagement
DATABASE_USERNAME=youruser
DATABASE_PASSWORD=yourpassword
```

**2. Build for production**
```bash
nx build api --prod
```

**3. Deploy to your server**
- Use PM2 for process management
- Set up Nginx as reverse proxy
- Use SSL certificate (Let's Encrypt)

### Frontend Deployment

**1. Update API URL**

Edit `apps/dashboard/src/app/services/*.service.ts`:
```typescript
private apiUrl = 'https://your-domain.com/api';
```

**2. Build for production**
```bash
nx build dashboard --prod
```

**3. Deploy static files**
- Upload `dist/apps/dashboard` to your hosting (Netlify, Vercel, AWS S3, etc.)
- Configure redirects for Angular routing

---

## Future Enhancements

Here are some ideas to make this project even better:

### Security Improvements
- [ ] JWT refresh tokens (for better security)
- [ ] Two-factor authentication (2FA)
- [ ] Rate limiting on API endpoints
- [ ] CSRF protection
- [ ] Session management
- [ ] Password reset functionality

### Features
- [ ] Task comments and attachments
- [ ] Task due dates and reminders
- [ ] Email notifications
- [ ] Team collaboration features
- [ ] Task templates
- [ ] Bulk task operations
- [ ] Export tasks to CSV/PDF
- [ ] Calendar view
- [ ] Kanban board view
- [ ] Task tags and labels

### UI/UX Enhancements
- [ ] Dark mode toggle
- [ ] Keyboard shortcuts
- [ ] Task completion animations
- [ ] Progress charts and analytics
- [ ] Customizable themes
- [ ] Mobile app (React Native or Ionic)

### Performance
- [ ] Redis caching for permissions
- [ ] Database query optimization
- [ ] Lazy loading in frontend
- [ ] Service workers for offline support
- [ ] GraphQL API option

### DevOps
- [ ] Docker containerization
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Automated testing in pipeline
- [ ] Database migrations
- [ ] Monitoring and logging (DataDog, Sentry)

---

## Project Structure Explained
```
📁 ssangaraju-93fdc310-7446-4628-9e81-2434cac49398/
│
├── 📁 apps/
│   ├── 📁 api/                          # Backend Application
│   │   ├── 📁 src/
│   │   │   ├── 📁 app/
│   │   │   │   ├── 📁 auth/            # Authentication module
│   │   │   │   │   ├── auth.controller.ts
│   │   │   │   │   ├── auth.service.ts
│   │   │   │   │   ├── auth.module.ts
│   │   │   │   │   ├── 📁 strategies/   # JWT strategy
│   │   │   │   │   ├── 📁 guards/       # Security guards
│   │   │   │   │   └── 📁 decorators/   # Custom decorators
│   │   │   │   │
│   │   │   │   ├── 📁 tasks/           # Tasks module
│   │   │   │   │   ├── tasks.controller.ts
│   │   │   │   │   ├── tasks.service.ts
│   │   │   │   │   ├── tasks.module.ts
│   │   │   │   │   └── 📁 dto/         # Data transfer objects
│   │   │   │   │
│   │   │   │   ├── 📁 audit/           # Audit logging module
│   │   │   │   ├── 📁 seed/            # Database seeding
│   │   │   │   ├── 📁 entities/        # TypeORM entities
│   │   │   │   └── 📁 config/          # Configuration files
│   │   │   │
│   │   │   └── main.ts                 # Application entry point
│   │   │
│   │   ├── .env                         # Environment variables
│   │   └── jest.config.ts               # Test configuration
│   │
│   └── 📁 dashboard/                    # Frontend Application
│       ├── 📁 src/
│       │   ├── 📁 app/
│       │   │   ├── 📁 pages/
│       │   │   │   ├── 📁 login/       # Login page
│       │   │   │   └── 📁 dashboard/   # Main dashboard
│       │   │   │
│       │   │   ├── 📁 services/        # API services
│       │   │   │   ├── auth.service.ts
│       │   │   │   └── task.service.ts
│       │   │   │
│       │   │   ├── 📁 guards/          # Route guards
│       │   │   ├── 📁 interceptors/    # HTTP interceptors
│       │   │   └── 📁 pipes/           # Custom pipes
│       │   │
│       │   ├── styles.scss              # Global styles
│       │   └── index.html
│       │
│       └── tailwind.config.js           # TailwindCSS config
│
├── 📁 libs/
│   ├── 📁 data/                         # Shared data types
│   │   ├── 📁 src/lib/
│   │   │   ├── 📁 enums/               # UserRole, TaskStatus, etc.
│   │   │   ├── 📁 interfaces/          # TypeScript interfaces
│   │   │   └── 📁 dto/                 # Data transfer objects
│   │   │
│   │   └── index.ts                     # Public API
│   │
│   └── 📁 auth/                         # Shared auth logic
│       ├── 📁 src/lib/
│       │   ├── permissions.config.ts    # RBAC rules
│       │   └── 📁 enums/               # Action, Resource enums
│       │
│       └── index.ts                     # Public API
│
├── 📁 node_modules/                     # Dependencies (ignored in git)
├── 📁 dist/                             # Build output (ignored in git)
│
├── package.json                         # Project dependencies
├── nx.json                              # NX configuration
├── tsconfig.base.json                   # TypeScript base config
├── tailwind.config.js                   # TailwindCSS config
├── README.md                            # This file!
└── .gitignore                           # Git ignore rules
```


## Author

**Sai Naveen Sangaraju**
- GitHub: https://github.com/sainaveen25/Full-stack-Task-management-application/tree/main/ssangaraju-93fdc310-7446-4628-9e81-2434cac49398
- Email: sainaveen7691@gmail.com

---

Happy coding!

---
