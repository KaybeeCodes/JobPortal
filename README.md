# Job Portal — Full Stack MERN Application

A complete, production-ready job portal built with the MERN stack (MongoDB, Express, React, Node.js). Supports two user roles — **Job Seekers** and **Employers** — with full job posting, application, and tracking workflows.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Features](#2-features)
3. [Tech Stack](#3-tech-stack)
4. [Project Structure](#4-project-structure)
5. [Prerequisites](#5-prerequisites)
6. [Installation & Setup](#6-installation--setup)
7. [Environment Variables](#7-environment-variables)
8. [Running the App](#8-running-the-app)
9. [Seeding Demo Data](#9-seeding-demo-data)
10. [Demo Credentials](#10-demo-credentials)
11. [API Reference](#11-api-reference)
12. [Pages & Screens](#12-pages--screens)
13. [Troubleshooting](#13-troubleshooting)
14. [Deployment Notes](#14-deployment-notes)

---

## 1. Project Overview

JobPortal connects job seekers with employers through a clean, responsive interface. Employers can post and manage job listings, review applicants, and update hiring status. Job seekers can browse, filter, apply, and track their applications — all in one place.

The app uses **JWT-based authentication** with role-based access control so each user type only sees what's relevant to them.

---

## 2. Features

### For Job Seekers
- Browse all active job listings
- Search by keyword, location, job type, category, and experience level
- View full job details (salary, requirements, responsibilities, skills)
- Apply with a custom cover letter
- Save / bookmark jobs to revisit later
- Track all applications and their current status (pending, reviewing, shortlisted, offered, rejected)
- Withdraw pending applications
- Edit personal profile: bio, skills, resume link, location

### For Employers
- Post new job listings with full details (salary range, deadline, requirements, responsibilities)
- Mark jobs as **Featured** to appear on the homepage
- Edit or delete existing job postings
- View a list of all applicants for each job
- Update individual applicant status through the hiring pipeline
- Edit company profile: name, website, industry, size, description

### General
- JWT authentication (30-day token expiry)
- Role-based route protection on both frontend and backend
- Fully responsive — works on mobile, tablet, and desktop
- Toast notifications for all actions
- 404 page for unknown routes
- Paginated job listings (12 per page)

---

## 3. Tech Stack

| Layer       | Technology                        | Version  |
|-------------|-----------------------------------|----------|
| Frontend    | React                             | 18.x     |
| Build Tool  | Vite                              | 8.x      |
| Styling     | Tailwind CSS                      | 3.x      |
| Routing     | React Router DOM                  | 6.x      |
| HTTP Client | Axios                             | Latest   |
| Icons       | Lucide React                      | Latest   |
| Toasts      | React Hot Toast                   | Latest   |
| Backend     | Node.js + Express                 | 5.x      |
| Database    | MongoDB + Mongoose                | 9.x      |
| Auth        | JSON Web Tokens (jsonwebtoken)    | 9.x      |
| Passwords   | bcryptjs                          | Latest   |
| Validation  | express-validator                 | 7.x      |
| Dev Server  | nodemon                           | 3.x      |

---

## 4. Project Structure

```
job portal/
│
├── README.md
├── package.json                  # Root-level convenience scripts
│
├── backend/
│   ├── .env                      # Environment variables (NOT committed to git)
│   ├── package.json
│   ├── server.js                 # Express app entry point
│   ├── seed.js                   # Demo data seeder
│   │
│   ├── config/
│   │   └── db.js                 # MongoDB connection logic
│   │
│   ├── middleware/
│   │   └── auth.js               # JWT protect + role guards
│   │
│   ├── models/
│   │   ├── User.js               # User schema (jobseeker / employer / admin)
│   │   ├── Job.js                # Job schema with text index
│   │   └── Application.js        # Application schema (job + applicant)
│   │
│   └── routes/
│       ├── auth.js               # Register, login, profile, save job
│       ├── jobs.js               # CRUD for job listings
│       └── applications.js       # Apply, track, update, withdraw
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    │
    └── src/
        ├── main.jsx              # React entry point
        ├── App.jsx               # Router + layout shell
        ├── index.css             # Tailwind directives + custom classes
        │
        ├── context/
        │   └── AuthContext.jsx   # Global auth state (login, register, logout)
        │
        ├── services/
        │   └── api.js            # All Axios API calls (auth, jobs, applications)
        │
        ├── components/
        │   ├── Navbar.jsx        # Sticky top nav with dropdown menu
        │   ├── Footer.jsx        # Site footer with links
        │   ├── JobCard.jsx       # Reusable job listing card
        │   ├── Spinner.jsx       # Loading spinner
        │   └── ProtectedRoute.jsx # Auth + role guard wrapper
        │
        └── pages/
            ├── Home.jsx          # Landing page with search + featured jobs
            ├── Jobs.jsx          # Job listing browser with filters + pagination
            ├── JobDetail.jsx     # Full job detail + apply modal
            ├── Login.jsx         # Login form
            ├── Register.jsx      # Register form with role selector
            ├── Dashboard.jsx     # Employer: manage jobs + applicants | Seeker: track applications
            └── Profile.jsx       # Edit user profile / company info
```

---

## 5. Prerequisites

Make sure the following are installed on the target machine before proceeding:

### Required

| Tool    | Minimum Version | Download |
|---------|-----------------|----------|
| Node.js | 18.x or higher  | https://nodejs.org |
| npm     | 9.x or higher   | Comes with Node.js |
| MongoDB | 6.x or higher   | https://www.mongodb.com/try/download/community |

> **Alternative to local MongoDB:** You can use a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cloud cluster instead. See [Environment Variables](#7-environment-variables) for the connection string format.

### Check existing versions

```bash
node --version    # Should be v18.x or higher
npm --version     # Should be 9.x or higher
mongod --version  # If using local MongoDB
```

---

## 6. Installation & Setup

### Step 1 — Get the project files

If you received a ZIP file, extract it. If cloning from Git:

```bash
git clone <repository-url>
cd "job portal"
```

### Step 2 — Install backend dependencies

```bash
cd backend
npm install
```

This installs: `express`, `mongoose`, `dotenv`, `bcryptjs`, `jsonwebtoken`, `cors`, `express-validator`, `multer`, and `nodemon`.

### Step 3 — Install frontend dependencies

Open a new terminal (or navigate back to the project root):

```bash
cd frontend
npm install
```

This installs: `react`, `react-dom`, `react-router-dom`, `axios`, `react-hot-toast`, `lucide-react`, `tailwindcss`, and more.

### Step 4 — Configure environment variables

The backend requires a `.env` file. One is already included at `backend/.env`. Open it and update the values for your machine:

```bash
# On Mac/Linux
nano backend/.env

# On Windows (Notepad)
notepad backend\.env
```

See the [Environment Variables](#7-environment-variables) section for all options.

---

## 7. Environment Variables

File location: `backend/.env`

```env
# Port the Express server listens on
PORT=5000

# MongoDB connection string
# Option A — Local MongoDB (default)
MONGO_URI=mongodb://localhost:27017/jobportal

# Option B — MongoDB Atlas (cloud)
# MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/jobportal?retryWrites=true&w=majority

# Secret key used to sign JWT tokens
# Change this to a long random string in production
JWT_SECRET=your_super_secret_jwt_key_change_in_production

# Application environment
NODE_ENV=development
```

### Using MongoDB Atlas (no local install needed)

1. Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and create a free account
2. Create a free **M0** cluster
3. Under **Database Access**, create a database user with read/write permissions
4. Under **Network Access**, add `0.0.0.0/0` to allow connections from anywhere
5. Click **Connect → Connect your application** and copy the connection string
6. Paste it as `MONGO_URI` in `backend/.env`, replacing `<username>` and `<password>`

---

## 8. Running the App

You need **two terminals** running simultaneously — one for the backend, one for the frontend.

### Terminal 1 — Start the backend

```bash
cd backend
npm run dev
```

Expected output:
```
[nodemon] starting `node server.js`
Server running on port 5000
MongoDB Connected: localhost
```

> The backend runs at **http://localhost:5000**

### Terminal 2 — Start the frontend

```bash
cd frontend
npm run dev
```

Expected output:
```
  VITE v8.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

> The frontend runs at **http://localhost:5173**

Open **http://localhost:5173** in your browser.

---

### Platform-specific notes

#### Windows

Use Command Prompt, PowerShell, or Windows Terminal. Navigate with `cd`:

```cmd
cd "C:\path\to\job portal\backend"
npm run dev
```

If `mongod` is not recognized, start MongoDB from the Services panel or run:

```cmd
"C:\Program Files\MongoDB\Server\6.0\bin\mongod.exe" --dbpath="C:\data\db"
```

#### macOS

MongoDB can be installed via Homebrew:

```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

#### Linux (Ubuntu/Debian)

```bash
# Import MongoDB public key
curl -fsSL https://www.mongodb.org/static/pgp/server-6.0.asc | sudo gpg --dearmor -o /usr/share/keyrings/mongodb-server-6.0.gpg

# Add the repo and install
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

---

## 9. Seeding Demo Data

The seed script creates 3 demo users and 6 job listings so you can explore the app immediately without creating data manually.

```bash
cd backend
node seed.js
```

Expected output:
```
Connected to MongoDB
✅ Seeded 6 jobs, 3 users

 Demo Credentials:
  Job Seeker: seeker@demo.com / password123
  Employer:   employer@demo.com / password123
  Employer 2: health@demo.com / password123
```

> **Warning:** The seed script deletes all existing users, jobs, and applications before inserting fresh data. Do not run it in production.

---

## 10. Demo Credentials

After seeding, use these accounts to explore both user roles:

| Role       | Email               | Password    | Description                          |
|------------|---------------------|-------------|--------------------------------------|
| Job Seeker | seeker@demo.com     | password123 | Jane Smith — can apply to jobs       |
| Employer   | employer@demo.com   | password123 | TechCorp Inc. — 3 active job posts   |
| Employer 2 | health@demo.com     | password123 | HealthFirst — 2 active job posts     |

---

## 11. API Reference

All endpoints are prefixed with `http://localhost:5000`.

### Authentication — `/api/auth`

| Method | Endpoint              | Auth Required | Body / Params                        | Description              |
|--------|-----------------------|---------------|--------------------------------------|--------------------------|
| POST   | `/api/auth/register`  | No            | `name, email, password, role`        | Create a new account     |
| POST   | `/api/auth/login`     | No            | `email, password`                    | Login and receive token  |
| GET    | `/api/auth/me`        | Yes           | —                                    | Get current user profile |
| PUT    | `/api/auth/profile`   | Yes           | Any user/company fields              | Update profile           |
| POST   | `/api/auth/save-job/:id` | Yes (seeker) | —                                 | Toggle save/unsave a job |

### Jobs — `/api/jobs`

| Method | Endpoint              | Auth Required | Description                          |
|--------|-----------------------|---------------|--------------------------------------|
| GET    | `/api/jobs`           | No            | List all active jobs (filterable)    |
| GET    | `/api/jobs/featured`  | No            | Get featured jobs (homepage)         |
| GET    | `/api/jobs/employer`  | Yes (employer)| Get employer's own job listings      |
| GET    | `/api/jobs/:id`       | No            | Get a single job by ID               |
| POST   | `/api/jobs`           | Yes (employer)| Create a new job listing             |
| PUT    | `/api/jobs/:id`       | Yes (employer)| Update an existing job               |
| DELETE | `/api/jobs/:id`       | Yes (employer)| Delete a job listing                 |

**Query parameters for `GET /api/jobs`:**

| Param      | Type   | Example           | Description                  |
|------------|--------|-------------------|------------------------------|
| keyword    | string | `React Developer` | Full-text search             |
| location   | string | `New York`        | Partial match on location    |
| type       | string | `full-time`       | Filter by job type           |
| category   | string | `Technology`      | Filter by category           |
| experience | string | `senior`          | Filter by experience level   |
| page       | number | `2`               | Page number (default: 1)     |
| limit      | number | `12`              | Results per page (default: 10)|

### Applications — `/api/applications`

| Method | Endpoint                       | Auth Required  | Description                           |
|--------|--------------------------------|----------------|---------------------------------------|
| POST   | `/api/applications`            | Yes (seeker)   | Apply to a job                        |
| GET    | `/api/applications/my`         | Yes (seeker)   | Get my submitted applications         |
| GET    | `/api/applications/job/:jobId` | Yes (employer) | Get all applicants for a job          |
| PUT    | `/api/applications/:id/status` | Yes (employer) | Update application status             |
| DELETE | `/api/applications/:id`        | Yes (seeker)   | Withdraw an application               |

**Application status values:** `pending` → `reviewing` → `shortlisted` → `interviewed` → `offered` / `rejected`

---

## 12. Pages & Screens

| Route        | Page         | Access         | Description                                          |
|--------------|--------------|----------------|------------------------------------------------------|
| `/`          | Home         | Public         | Hero search, category grid, featured jobs, CTA       |
| `/jobs`      | Jobs         | Public         | Full job browser with sidebar filters + pagination   |
| `/jobs/:id`  | Job Detail   | Public         | Full job info + apply modal (seekers) or save button |
| `/login`     | Login        | Public         | Email + password sign-in form                        |
| `/register`  | Register     | Public         | Account creation with role selector                  |
| `/dashboard` | Dashboard    | Authenticated  | Employers: manage jobs + applicants. Seekers: track applications |
| `/profile`   | Profile      | Authenticated  | Edit personal info, skills, company details          |

---

## 13. Troubleshooting

### `ECONNREFUSED` — Cannot connect to MongoDB

The backend cannot reach the database. Fix:
- Ensure MongoDB is running: `mongod` (local) or check Atlas network access
- Verify `MONGO_URI` in `backend/.env` is correct
- On Windows, start MongoDB from Services or run `mongod.exe` manually

### `Port 5000 already in use`

Another process is using port 5000. Either:
- Kill the process: `npx kill-port 5000`
- Or change `PORT` in `backend/.env` to `5001` and update `src/services/api.js` line 3 to match

### `Port 5173 already in use`

Vite will automatically try the next available port (5174, 5175, etc.) — check your terminal for the actual URL. If the frontend cannot reach the backend, update `src/services/api.js`:

```js
const API = axios.create({ baseURL: 'http://localhost:5000/api' });
```

### JWT errors / `Not authorized`

- Your token may have expired (30-day default). Log out and log in again.
- Check that `JWT_SECRET` in `.env` matches what was used when the token was issued (if you changed it, existing tokens are invalidated)

### Blank page on frontend

- Open browser DevTools (F12) → Console for errors
- Ensure the backend is running and reachable at `http://localhost:5000/api/health`
- Clear browser cache or try an incognito window

### Seed script fails

- MongoDB must be running before running `node seed.js`
- Check that `MONGO_URI` in `backend/.env` is set correctly

### `npm install` fails

- Try deleting `node_modules` and `package-lock.json`, then re-run `npm install`
- Ensure Node.js version is 18 or higher: `node --version`

---

## 14. Deployment Notes

### Deploy backend to Render / Railway / Fly.io

1. Push the `backend/` folder to a Git repository
2. Set the following environment variables in the platform dashboard:
   - `MONGO_URI` — your MongoDB Atlas connection string
   - `JWT_SECRET` — a long, random secret (use a password generator)
   - `NODE_ENV` — `production`
   - `PORT` — the platform usually sets this automatically
3. Set the start command to `node server.js`

### Deploy frontend to Vercel / Netlify

1. Push the `frontend/` folder (or the whole repo) to GitHub
2. Connect the repo to Vercel/Netlify
3. Set build command: `npm run build`
4. Set publish directory: `dist`
5. Update `src/services/api.js` to point to your deployed backend URL:

```js
const API = axios.create({ baseURL: 'https://your-backend-url.onrender.com/api' });
```

### Update CORS for production

In `backend/server.js`, update the CORS origin to your deployed frontend URL:

```js
app.use(cors({ origin: 'https://your-app.vercel.app', credentials: true }));
```

### Security checklist before going live

- [ ] Change `JWT_SECRET` to a strong random string (32+ characters)
- [ ] Use MongoDB Atlas with IP allowlist instead of `0.0.0.0/0`
- [ ] Remove or disable the seed script endpoint
- [ ] Set `NODE_ENV=production`
- [ ] Serve frontend from a CDN (Vercel/Netlify handles this automatically)
- [ ] Add rate limiting to auth routes (`express-rate-limit`)
