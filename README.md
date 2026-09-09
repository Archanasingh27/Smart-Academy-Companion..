# 🎓 Smart Academic Companion (SAC)

> **A centralized, AI-powered academic management and learning ecosystem for students, faculty, and institutional administrators.**

---

## 📌 Overview

**Smart Academic Companion (SAC)** is a comprehensive full-stack platform designed to streamline academic operations, empower student learning, facilitate faculty workflows, and provide administrative intelligence through a unified, modern interface.

---

## 🏗️ Architecture & Modules

The repository is structured as a monorepo comprising three core subsystems:

```
Smart-Academy-Companion/
├── sac/            # 🧑‍🎓 Student & 👨‍🏫 Faculty Web Application
├── sac-admin/      # 🛡️ Institutional Admin Management Portal
└── sac-backend/    # ⚙️ RESTful API & Business Logic Server
```

---

## ✨ Features

### 🧑‍🎓 Student Portal (`sac`)
- **Interactive Dashboard**: Real-time overview of upcoming classes, pending assignments, announcements, and attendance summary.
- **Academic Progress Tracking**: Visual performance charts and analytics across subjects.
- **Dynamic Timetable**: Daily and weekly schedule management.
- **Doubt Resolution**: Ask queries directly to faculty members with status tracking.
- **Notes & Assignments**: Access study material, download resources, and submit coursework.
- **Campus Events**: Event calendar with registration and reminder capabilities.
- **🤖 AI Academic Assistant**: Intelligent conversational bot to answer academic queries and assist with study planning.

### 👨‍🏫 Faculty Portal (`sac`)
- **Faculty Dashboard**: Schedule, student requests, and pending tasks overview.
- **Attendance Management**: Mark and track student attendance by class and section.
- **Marks Entry & Grading**: Input internal marks, exam results, and assess student submissions.
- **Doubt Clearance**: Review and respond to student doubts and academic questions.
- **Notes & Resource Upload**: Upload course syllabus, lecture notes, and assignment prompts.
- **Event Creation**: Host academic workshops, seminars, and club activities.
- **Certificate Issuance**: Manage and issue participation/achievement certificates.

### 🛡️ Admin Management Portal (`sac-admin`)
- **Administrative Dashboard & Analytics**: Institutional metrics, enrollment statistics, and performance KPIs.
- **Student & Faculty Management**: User lifecycle management, approvals, and role assignments.
- **Curriculum & Department Management**: Department course configurations and academic cataloging.
- **Master Timetable Coordination**: Institution-wide scheduling and conflict prevention.
- **Certificate Verification & Management**: Department-level certificate templates and auditing.

### ⚙️ Backend & API Services (`sac-backend`)
- **Layered Architecture**: Clean separation with Controllers, Services, Repositories, and Models.
- **Secure Authentication**: JWT-based session security with bcrypt password hashing and Role-Based Access Control (RBAC).
- **Validation Pipeline**: Robust request validation with `express-validator`.
- **File Management**: Multipart file handling using `multer` for documents and notes.
- **Database**: MongoDB with Mongoose ODM for flexible and scalable data modeling.

---

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| **Frontend (Student/Faculty)** | React 19, Vite, Material UI (MUI), Emotion, Recharts, React Router v7 |
| **Admin Portal** | React 19, Vite, Material UI (MUI), Emotion, Recharts, React Router v7 |
| **Backend API** | Node.js, Express.js, MongoDB, Mongoose, JWT, Multer, Morgan |
| **Deployment Ready** | Vercel configuration (`vercel.json`) included for all services |

---

## 🚀 Getting Started

### 📋 Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm** or **yarn** / **pnpm**
- **MongoDB** (Local instance or MongoDB Atlas connection URI)

---

### 📥 1. Clone the Repository

```bash
git clone https://github.com/Archanasingh27/Smart-Academy-Companion...git
cd project
```

---

### ⚙️ 2. Backend Setup (`sac-backend`)

```bash
cd sac-backend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env

# Seed initial database data (Optional)
npm run seed

# Start development server
npm run dev
```
> Server runs by default on `http://localhost:5000` (or the port defined in `.env`).

---

### 🧑‍🎓 3. Student/Faculty Portal Setup (`sac`)

```bash
cd ../sac

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env

# Start frontend application
npm run dev
```
> Student/Faculty app runs by default on `http://localhost:5173`.

---

### 🛡️ 4. Admin Portal Setup (`sac-admin`)

```bash
cd ../sac-admin

# Install dependencies
npm install

# Start admin application
npm run dev
```
> Admin portal runs by default on `http://localhost:5174`.

---

## 🔐 Environment Configuration

### Backend (`sac-backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sac_db
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
```

### Frontend (`sac/.env`)
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 📂 Project Structure

```
project/
├── sac/                       # Student & Faculty UI
│   ├── src/
│   │   ├── components/        # Layout, charts, protected routes
│   │   ├── context/           # Auth and global state
│   │   ├── data/              # Mock and static datasets
│   │   ├── pages/             # Student, Faculty, Admin, Auth, AI pages
│   │   └── services/          # API Axios client
│   ├── package.json
│   └── vite.config.js
│
├── sac-admin/                 # Admin Dashboard UI
│   ├── src/
│   │   ├── components/        # Admin navigation & topbar
│   │   ├── context/           # Admin Auth Context
│   │   ├── pages/             # Analytics, Approvals, Timetable, Students
│   │   └── services/          # Admin API client
│   ├── package.json
│   └── vite.config.js
│
├── sac-backend/               # Node/Express API
│   ├── config/                # DB & Multer configuration
│   ├── controllers/           # Route controller handlers
│   ├── middleware/            # Auth, RBAC, error handling, validation
│   ├── models/                # Mongoose schema models
│   ├── repositories/          # Data access layer
│   ├── routes/                # Express API routes
│   ├── seeds/                 # Database seed scripts
│   ├── services/              # Business logic services
│   ├── validators/            # Request body validators
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## 📄 License

This project is open-source and available under the [ISC License](LICENSE).
