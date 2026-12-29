# 🏨 HostelFix AI

### Smart Hostel Complaint Management System

HostelFix AI is a full-stack web application designed to simplify hostel complaint management. It provides a centralized platform where students can submit complaints, wardens can manage and assign them, and maintenance staff can track and resolve assigned issues.

🌐 **Live Demo:** https://hostel-fix-ai.vercel.app/

---

## 🚀 Key Features

### 👨‍🎓 Student Dashboard
- Secure student registration and login.
- Submit hostel complaints.
- View and track complaint status.
- Edit or delete eligible complaints.
- View complaint activity history.
- Manage profile information.

### 🧑‍💼 Warden Dashboard
- View complaints submitted by students.
- Assign complaints to maintenance staff.
- Monitor complaint progress.
- Update complaint status.
- Track complaint activity.

### 🛠️ Maintenance Staff Dashboard
- View assigned complaints.
- Update complaint status.
- Track assigned maintenance tasks.

### 🔐 Authentication & Security
- Supabase authentication.
- Email verification.
- Role-based access control.
- Protected backend API endpoints.
- User-specific complaint access.

---

## 🧰 Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Python, FastAPI |
| Database | PostgreSQL (Neon) |
| Authentication | Supabase Auth |
| API Communication | Axios, REST API |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | Git & GitHub |

---

## 🏗️ System Architecture

```text
              STUDENT / WARDEN / STAFF
                         |
                         v
                  React + Vite
                    (Vercel)
                         |
                         v
                  FastAPI Backend
                    (Render)
                         |
              +----------+----------+
              |                     |
              v                     v
        Supabase Auth          Neon PostgreSQL
        Authentication         Database
```

---

## ⚙️ Local Installation

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/HostelFix-AI.git
cd HostelFix-AI
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate the environment:

**Windows:**
```powershell
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file using `backend/.env.example` and configure the required database and authentication variables.

Start the backend:

```bash
uvicorn main:app --reload
```

Backend runs at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file using `frontend/.env.example` and configure the required frontend environment variables.

Start the frontend:

```bash
npm run dev
```

The frontend runs at the local URL provided by Vite.

---

## 🔄 Complaint Management Workflow

1. Student logs in and submits a complaint.
2. The complaint is stored in PostgreSQL.
3. Warden views the submitted complaint.
4. Warden assigns the complaint to maintenance staff.
5. Assigned staff updates the complaint status.
6. Student can track the updated status and activity history.

---

## ☁️ Deployment

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** Neon PostgreSQL
- **Authentication:** Supabase

---

## 🔒 Environment Variables

Sensitive credentials are not included in this repository.

Configure environment variables locally and on the respective hosting platforms using the provided `.env.example` files.

Never commit actual `.env` files, database passwords, or private API keys.

---

## 🎯 Project Objective

The objective of HostelFix AI is to improve communication between students, hostel administration, and maintenance staff by providing a structured, transparent, and accessible complaint management system.

---

## 👨‍💻 Developer

**Aditya Kumar**

GitHub: https://github.com/Aditya3803Kr

---

⭐ If you find this project interesting, consider giving the repository a star!