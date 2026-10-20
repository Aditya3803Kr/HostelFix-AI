# HostelFix AI – Architecture Document

> **Status note:** This document describes the **planned** architecture. Nothing described here is implemented yet unless explicitly marked otherwise. Right now only the project folders and `requirements.md` exist.

---

## 1. Purpose of This Document

This document explains how HostelFix AI is intended to be built, what each technology does, and **why** each choice was made. It serves as a shared reference so that every build decision can be checked against a written plan, and so that a beginner (the author) can learn the reasoning behind each piece.

---

## 2. Overview of the System

HostelFix AI is a planned web application for managing hostel maintenance complaints.

- **Students** submit complaints (e.g., "the fan in room 204 is broken") and track their own complaints.
- **Maintenance staff** see only the complaints assigned to them.
- **Wardens** review complaints within their authorized scope, and confirm or change the category and priority suggested by AI.
- **AI (Claude)** suggests a category and priority and may produce a short summary. It never makes the final decision.

**Why this shape?** A hostel has several roles with different needs, so the system must carefully control who sees what. AI saves wardens time, but humans stay in charge.

---

## 3. Responsibilities of Each Technology

| Technology | Planned Responsibility | Why It Was Chosen |
|---|---|---|
| **React + JavaScript** | Builds the user interface (forms, lists, dashboards). | Most popular UI library; huge beginner resources. |
| **Vite** | Runs the frontend during development and bundles it for production. | Fast and simple to start with. |
| **Python + FastAPI** | The backend: business logic, validation, authorization, talking to Claude and the database. | Python is beginner-friendly; FastAPI gives automatic validation and clear API documentation. |
| **PostgreSQL (Supabase)** | Stores complaints and related records permanently. | Reliable relational database; Supabase manages hosting and backups for us. |
| **Supabase Auth** | Handles sign-up, login, and issuing identity tokens. | Authentication is security-critical and easy to get wrong; using a proven service is safer than building our own. |
| **Claude API** | Suggests category, priority, and summary for complaints. | Strong language understanding without us training a model. |
| **Git + GitHub** | Tracks code history and enables backup and collaboration. | Lets us undo mistakes and see how the project evolved. |
| **Vercel** | Hosts the frontend. | Simple deployment for React/Vite apps. |
| **Render** | Hosts the backend. | Simple deployment for Python web services. |

---

## 4. How the Components Communicate

1. **Browser ⇄ Supabase Auth:** The user logs in; Supabase returns a signed token proving who they are.
2. **React → FastAPI (HTTP/HTTPS):** React sends requests to the backend and includes the token in each request.
3. **FastAPI → Supabase Auth (verification):** FastAPI checks that the token is genuine and not expired.
4. **FastAPI ⇄ PostgreSQL:** FastAPI reads and writes complaint data.
5. **FastAPI → Claude API:** FastAPI sends minimal complaint text and receives suggestions.

**Key rule:** React never talks to Claude, and does not make trusted decisions. Anything security-sensitive happens in the backend.

**Why?** The browser is under the user's control, so anything in it can be inspected or altered. The backend is the trusted gatekeeper.

> **Open decision to settle early:** whether the frontend ever accesses the database directly through Supabase. Our plan is **no** — all data access goes through FastAPI so authorization lives in one place.

---

## 5. Text-Based Architecture Diagram (Planned)

```
        ┌──────────────────────────┐
        │   User's Browser         │
        │   React app (Vercel)     │
        └───────┬──────────┬───────┘
                │          │
      1. Login  │          │ 2. API requests (HTTPS)
                │          │    + auth token
                ▼          ▼
   ┌────────────────┐   ┌─────────────────────────┐
   │ Supabase Auth  │◄──│ FastAPI Backend (Render)│
   │ (identity)     │ 3.│ - validates input       │
   └────────────────┘ verify - checks permissions │
                        │ - holds secrets         │
                        └────┬───────────┬────────┘
                             │           │
                 4. Read/    │           │ 5. Minimal complaint
                    write    ▼           ▼    text only
              ┌──────────────────┐  ┌─────────────┐
              │ PostgreSQL       │  │ Claude API  │
              │ (Supabase)       │  │ (external)  │
              └──────────────────┘  └─────────────┘
```

---

## 6. Complete Flow of Submitting a Complaint (Planned)

1. Student logs in and opens the complaint form.
2. Student fills in the description and submits.
3. React sends the request to FastAPI with the auth token.
4. FastAPI verifies the token and identifies the student and their role.
5. FastAPI validates the input (required fields, length limits, allowed values).
6. FastAPI saves the complaint in PostgreSQL, linked to that student, with a "pending classification" state.
7. FastAPI returns a success response to React so the student sees confirmation.
8. AI classification is attempted (see Section 7).
9. The warden later sees the complaint with any AI suggestions.

**Why save first, classify after?** Saving the complaint is the essential job. AI is a bonus. If AI were done first and failed, the complaint could be lost.

**Why does the server identify the student, not the form?** If the form said who the student was, someone could pretend to be another student.

---

## 7. Flow of AI-Assisted Classification (Planned)

1. After the complaint is saved, FastAPI prepares a minimal request for Claude: only the complaint description and what is needed to classify it.
2. FastAPI sends it to Claude with the API key stored on the server.
3. Claude returns a suggested category, priority, and short summary.
4. FastAPI checks that the response is in an expected format and uses only allowed values. Anything unexpected is discarded.
5. FastAPI stores the suggestions, clearly marked as **AI-suggested, not confirmed**.
6. The warden reviews and confirms or overrides them. The final decision is the warden's.

**Why send minimal data?** Privacy. Student names, emails, and room numbers are not needed to judge urgency, so they are not sent. Less data shared means less risk.

**Why validate Claude's answer?** AI output can be wrong or oddly formatted. We treat it as untrusted input.

---

## 8. Authentication and Authorization Flow (Planned)

**Authentication = "Who are you?"  Authorization = "What are you allowed to do?"**

1. User logs in through Supabase Auth and receives a token.
2. React sends the token with each API request.
3. FastAPI verifies the token's signature and expiry.
4. FastAPI determines the user's role (student, maintenance, warden) from trusted data, not from anything the user typed.
5. FastAPI applies access rules on every request:

| Role | Planned Access |
|---|---|
| Student | Only their own complaints |
| Maintenance staff | Only complaints assigned to them |
| Warden | Only complaints within their authorized scope (e.g., their hostel or block; exact scope to be defined in `requirements.md`) |

6. If a rule fails, FastAPI refuses the request.

**Why check on every request?** A hidden button in React is not security; a determined user can call the API directly. Only server-side checks are reliable.

---

## 9. Security Considerations (Planned)

- **Claude API key stays on the backend** in environment variables, never in frontend code or GitHub. *Why:* anything shipped to the browser is public.
- **Secrets never committed to Git.** *Why:* repositories are often copied and shared, and old commits persist.
- **Server-side token verification and authorization** on every protected request.
- **Input validation** in FastAPI. *Why:* never trust data from a client.
- **HTTPS only** between all components, to prevent eavesdropping.
- **CORS restricted** so only our frontend origin may call the backend.
- **Least privilege:** each role and each service gets only the access it needs.
- **Data minimization for AI:** send only what is necessary.
- **Careful error messages:** do not leak internal details to users.
- **Human oversight of AI:** suggestions are advisory only.

---

## 10. Error Handling and Claude Unavailability (Planned)

| Situation | Planned Behavior | Why |
|---|---|---|
| Claude is down, slow, or errors | Complaint is already saved; marked "AI classification pending/failed"; warden classifies manually. | The core function must not depend on a third party. |
| Claude returns invalid output | Discard it and treat as a failure. | Avoid storing bad data. |
| Invalid user input | Return a clear, friendly validation error. | Help the user fix it. |
| Missing or invalid token | Refuse the request (not logged in). | Protect data. |
| Not permitted | Refuse the request (not allowed). | Enforce roles. |
| Database error | Return a generic error and log details server-side. | Avoid exposing internals. |

**Planned improvement (later):** retry failed AI classifications automatically or via a warden "retry" action. The exact approach is still to be decided.

---

## 11. Planned Deployment Architecture

- **Frontend:** built from Vite and hosted on **Vercel**.
- **Backend:** FastAPI hosted on **Render**, with secrets set as environment variables in Render's settings.
- **Database and Auth:** managed by **Supabase** (hosted, not run by us).
- **Claude:** accessed over the internet from the backend only.
- **Code:** on **GitHub**; the `database/` folder holds documentation and SQL files, not a copy of the live database.

**Why separate hosting?** The frontend is static files and the backend is a running server; each platform suits one of these well. It also lets us update one without touching the other.

**Things to be aware of:** the backend and frontend will have different URLs, so CORS must be set up correctly. Free tiers on some platforms may sleep when idle, causing slow first requests.

---

## 12. Important Architectural Decisions and Reasons

| Decision | Why (Simple English) |
|---|---|
| Separate frontend and backend | Each has one clear job; easier to learn, test, and secure. |
| All data access through FastAPI | Security rules live in one place, so they cannot be skipped. |
| Use Supabase Auth instead of building login | Password handling is risky; a trusted service reduces mistakes. |
| Authorization enforced on the server | The browser cannot be trusted. |
| Claude called only from backend | Keeps the API key secret. |
| Save complaint before AI runs | A complaint must never be lost because of AI failure. |
| AI suggests, warden decides | AI can be wrong; humans are accountable. |
| Send minimal data to Claude | Protects student privacy. |
| Managed database (Supabase) | We avoid running and backing up a database ourselves as beginners. |
| `database/` holds docs and SQL only | The live database is hosted elsewhere; the repo records how it is set up. |
| Managed hosting (Vercel, Render) | Less server management, more time to learn the app itself. |

---

## 13. Glossary

- **API:** A set of rules letting one program request things from another.
- **HTTP/HTTPS:** The protocol browsers use to talk to servers; HTTPS is the encrypted version.
- **Frontend:** The part users see and interact with (React).
- **Backend:** The server-side part that applies rules and handles data (FastAPI).
- **Authentication:** Proving who you are.
- **Authorization:** Deciding what you may do.
- **Token:** A signed digital proof of identity sent with requests.
- **Role:** A user category (student, maintenance, warden) with specific permissions.
- **Validation:** Checking that input is acceptable before using it.
- **CORS:** A browser rule controlling which websites may call an API.
- **Environment variable:** A setting, often a secret, kept outside the code.
- **Managed service:** A service run and maintained by a provider for you.
- **Least privilege:** Giving only the minimum access needed.
- **Data minimization:** Sharing only the data that is necessary.
- **Human oversight:** A person reviews and can override automated decisions.
- **Classification:** Assigning a complaint a category and priority.
- **Fallback:** A backup behavior when something fails.
- **Deployment:** Putting the app on the internet so others can use it.
- **Version control:** Tracking changes to code over time (Git).
- **Planned vs. implemented:** Planned means designed but not built; implemented means built and working. At this time, nothing here is implemented.