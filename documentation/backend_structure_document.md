# EduBot AI-Powered School Management
## Backend Structure Document

This document explains how the backend of the EduBot system is built, hosted, and maintained. It’s written in everyday language so you don’t need a deep technical background to understand how everything fits together.

---

## 1. Backend Architecture

**Overall Design**
- We use Next.js as our main framework. It not only powers the website’s pages but also its API through Next.js API routes.
- We follow a layered approach:
  - **Routes** handle incoming requests.
  - **Controllers/Services** apply business logic (e.g., checking permissions, calling AI services).
  - **Data Layer (Prisma)** talks to the database.
  - **Middleware** manages authentication and role checks.

**Scalability, Maintainability & Performance**
- **Serverless Functions**: Each API route can run independently, which makes it easy to scale only the parts of the app under heavy load.
- **Modular Code**: We split features by domain (e.g., `users`, `schedules`, `grades`), so adding or updating a feature has minimal impact elsewhere.
- **TypeScript everywhere**: Early error detection and consistent types between frontend and backend.

---

## 2. Database Management

**Technology**
- SQL database: **PostgreSQL** (relational, reliable, widely supported).
- We use **Prisma ORM** to define our data models and run database migrations.

**How Data is Structured & Accessed**
- Data lives in tables with clear relationships (for example, a `teacher` belongs to a `user`, and a `grade` belongs to both a `student` and a `subject`).
- Access is done via the generated Prisma client, which lets us read and write data with simple JavaScript/TypeScript calls.
- Migrations are tracked in a folder so changes to the schema are versioned and repeatable.

**Additional Data Stores**
- **Redis** (NoSQL, in-memory) for:
  - Caching heavy or frequently accessed data (e.g., timetables, leaderboard stats).
  - Session storage or rate limiting counters.

---

## 3. Database Schema

**Key Entities (Human-Readable)**
- **User**: Holds login information and role (`KURIKULUM`, `GURU`, `SISWA`).
- **Student / Teacher**: Profile details linked to a `User`.
- **Class**: Represents a group of students. Teachers are assigned to classes.
- **Subject**: A topic (Math, History, etc.) taught in a class.
- **Schedule**: Links `Class`, `Subject`, `Teacher`, and time slots.
- **Grade**: Records a `Student`’s score for a `Subject`.
- **Module / RPP**: Lesson materials and planning documents.
- **ChatMessage**: Records messages in class/group chat or one-on-one.
- **Session**: Tracks user sessions when using JWT/NextAuth.

**Example PostgreSQL Schema**
```sql
-- Users and Roles
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Students & Teachers
CREATE TABLE students (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  full_name TEXT NOT NULL,
  class_id INTEGER REFERENCES classes(id)
);
CREATE TABLE teachers (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  full_name TEXT NOT NULL
);

-- Classes & Subjects
CREATE TABLE classes (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  year INTEGER NOT NULL
);
CREATE TABLE subjects (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT
);

-- Scheduling & Grading
CREATE TABLE schedules (
  id SERIAL PRIMARY KEY,
  class_id INTEGER REFERENCES classes(id),
  subject_id INTEGER REFERENCES subjects(id),
  teacher_id INTEGER REFERENCES teachers(id),
  start_time TIMESTAMP,
  end_time TIMESTAMP
);
CREATE TABLE grades (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES students(id),
  subject_id INTEGER REFERENCES subjects(id),
  score NUMERIC,
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chat Messages
CREATE TABLE chat_messages (
  id SERIAL PRIMARY KEY,
  sender_id INTEGER REFERENCES users(id),
  room_id TEXT,
  content TEXT,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```  
*Note: The full model includes additional tables (modules, RPPs, file metadata, notifications, audit logs, etc.) following the same pattern.*

---

## 4. API Design and Endpoints

We follow a RESTful approach using Next.js API routes under `/api/v1/`.

**Authentication**
- `POST /api/v1/auth/login` — user submits email/password, receives JWT or session cookie.
- `POST /api/v1/auth/logout` — clears session.

**User & Role Management**
- `GET /api/v1/users/me` — retrieves current user profile.
- `POST /api/v1/users` — create new user (admin-only).

**Students, Teachers, Classes, Subjects**
- `GET /api/v1/students` & `POST /api/v1/students` & `PUT/PATCH /api/v1/students/:id` & `DELETE /api/v1/students/:id`.
- Equivalent endpoints under `/teachers`, `/classes`, `/subjects`.

**Schedules & Grades**
- `GET /api/v1/schedules`, `POST /api/v1/schedules`, etc.
- `GET /api/v1/grades`, `POST /api/v1/grades`, etc.

**AI-Powered Endpoints**
- `POST /api/v1/ai/generate-schedule` — calls Gemini API to suggest optimized schedules.
- `POST /api/v1/ai/educhat` — sends chat prompt to the AI assistant.

**File Upload & Storage**
- `POST /api/v1/files/upload` — user uploads RPPs, module docs; file is sent to Google Cloud Storage or Firebase Storage.
- `GET /api/v1/files/:fileId` — secure download link.

**Chat & Real-Time**
- While core chat history is in the `chat_messages` table, real-time delivery can use WebSockets or a service like Pusher.

**RBAC Middleware**
- All routes are protected by middleware that reads the user role from the session token and allows or denies access based on the route’s requirements.

---

## 5. Hosting Solutions

**Application Hosting**
- **Vercel** (recommended) for Next.js: auto-scales serverless functions for API routes and frontend pages.
- Alternatively, **Google Cloud Run** or **AWS Fargate** to run Docker containers.

**Database Hosting**
- **Google Cloud SQL** (PostgreSQL) with automated backups and replication.

**Caching & Sessions**
- **Google Cloud Memorystore** (Redis) or **AWS Elasticache** for session data and caching.

**File Storage**
- **Google Cloud Storage** or **Firebase Storage** for user-uploaded documents and lesson files.

**Why These Choices?**
- **Reliability**: Managed services with SLA guarantees.
- **Scalability**: Can handle sudden traffic spikes without manual intervention.
- **Cost-effectiveness**: Pay for what you use, with generous free tiers for small usage.

---

## 6. Infrastructure Components

- **Load Balancer**: Automatically routes traffic across serverless instances or containers.
- **CDN**: Vercel’s built-in CDN caches static assets close to end users for fast page loads.
- **Redis Cache**: Stores frequently requested data (schedules, leaderboards) to reduce database load.
- **Containerization (Docker)**: Ensures development, staging, and production environments behave the same.
- **API Gateway (optional)**: Can handle rate-limiting, request validation, and expose a unified endpoint.

These components work together to ensure fast, reliable responses, even under load.

---

## 7. Security Measures

**Authentication & Authorization**
- **NextAuth** or **JWT** for secure sign-in and session handling.
- **Role-Based Access Control (RBAC)** middleware to enforce permissions at every API endpoint.

**Data Protection**
- **HTTPS/TLS** enforced for all web traffic.
- **Encryption at Rest** for database and file storage (managed by cloud provider).
- **Environment Variables** (`.env`) store secrets (DB credentials, API keys) outside the codebase.

**Additional Best Practices**
- **Input Validation**: All API inputs are validated server-side to prevent injection attacks.
- **Content Security Policy (CSP)** headers configured to reduce XSS risks.
- **Rate Limiting** on critical endpoints (login, AI calls) to prevent abuse.
- **Audit Logging** for sensitive operations (role changes, grade edits).

---

## 8. Monitoring and Maintenance

**Performance & Health Monitoring**
- **Sentry** or **Datadog** for real-time error tracking.
- **Google Cloud Monitoring** / **AWS CloudWatch** for infrastructure metrics (CPU, memory, latency).
- **Prisma Studio** for a quick view of database state during development.

**Maintenance Strategies**
- **Automated Backups** of the database and storage buckets.
- **Prisma Migrate** for safe, versioned schema changes in staging and production.
- **Regular Dependency Updates** and security audits (using tools like Dependabot).
- **Smoke Tests** and **End-to-End Tests** to verify critical user flows after each deployment.

---

## 9. Conclusion and Overall Backend Summary

The EduBot backend is built on a modern, scalable stack:

- **Next.js API routes** paired with **Prisma ORM** and **PostgreSQL** for robust data handling.
- **Redis** for caching, **Google Cloud Storage** for files, and optional real-time layers for chat.
- A **layered, modular architecture** ensures we can add features quickly without breaking existing code.
- **Serverless hosting** or **container orchestration** delivers cost-effective scalability.
- **Security**, **monitoring**, and **maintenance** practices keep the system reliable and compliant.

Unique aspects include the integrated AI service layer (Gemini API), advanced RBAC middleware, and a unified codebase that serves both frontend and backend—speeding up development and simplifying deployment.

With this structure in place, teams can focus on delivering teaching, grading, and AI-powered features rather than rebuilding plumbing from scratch.