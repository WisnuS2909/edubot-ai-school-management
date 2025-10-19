# Project Requirements Document (PRD) for EduBot AI-Powered School Management System

## 1. Project Overview
EduBot is a web-based school management system that uses AI assistance to simplify curriculum planning, scheduling, grading, and communication for three main user roles: Kurikulum (Curriculum Planners), Guru (Teachers), and Siswa (Students). It solves the common problem of fragmented tools and manual processes by offering a unified platform where administrators can design teaching plans, teachers can manage classes and grades, and students can view materials and progress reports.

The system is being built to accelerate administrative workflows, improve data accuracy, and provide value-added AI features—like automated schedule generation and an AI-powered chat assistant (EduChat)—that help users make smarter decisions. Success will be measured by on-time feature delivery, secure role-based access, sub-2-second page loads, and positive user feedback on AI-powered functionalities.

## 2. In-Scope vs. Out-of-Scope

### In-Scope (Version 1)  
- User Authentication & Role Management (Kurikulum, Guru, Siswa) using JWT or NextAuth.  
- Role-Based Dashboards with dynamic sidebars and navigation.  
- CRUD Interfaces for core entities: Students, Teachers, Classes, Subjects, Modules.  
- Scheduling & Curriculum Planning: manual and AI-assisted timetable generation.  
- Assessment & Reporting: grade entry, average calculations, report card export, revision requests.  
- AI-Powered EduChat: chat interface backed by Gemini API with exponential backoff.  
- File Management: upload/download lesson plans, RPPs, assignments via Google Cloud Storage or Firebase.  
- Third-Party Integrations: Redis caching for schedules/leaderboards; basic FCM or WhatsApp notifications.  
- Theming: light/dark modes, responsive UI with Shadcn UI & Tailwind CSS.  
- Containerization: Docker setup for consistent dev and production environments.  

### Out-of-Scope (Future Phases)  
- Real-Time WebSockets for live chat or presence indicators.  
- Mobile-Native Apps (iOS/Android).  
- Multi-Language or Localization support.  
- Advanced Analytics Dashboard (beyond basic charts).  
- Parent/Guardian Portal.  
- Offline mode or PWA capabilities.  
- Marketplace or third-party plugin ecosystem.  

## 3. User Flow
A new user visits the public landing page and chooses to Sign Up or Sign In. Upon providing email and password (or OAuth), the system creates a session that embeds their assigned role (KURIKULUM, GURU, SISWA). After authentication, they are redirected to a role-specific dashboard. The sidebar renders only the menu items relevant to their permissions—for example, Kurikulum sees “Manage Curriculum” and “Generate Schedule,” while Siswa sees “My Classes” and “My Grades.”

From the dashboard, users click on a module: Kurikulum can create new subjects, configure RPP documents, or request AI-assisted timetables. Teachers navigate to “My Classes” to enter grades or open the EduChat interface for student Q&A. Students go to “Assignments” to upload homework or “Analytics” to view their performance charts. All data operations go through secure API routes that enforce role-based access control on the server.

## 4. Core Features
- **Authentication & Role Management:** Sign-up/sign-in, session tokens, role-based access control (RBAC).  
- **Dashboards & Navigation:** Dynamic sidebar, responsive layouts per role.  
- **Entity Management (CRUD):** Students, Teachers, Classes, Subjects, Modules.  
- **Scheduling & Curriculum Planning:** Manual drag-and-drop and AI-assisted schedule generation.  
- **Assessment & Reporting:** Grade entry forms, average calculations, report card exports, revision workflows.  
- **EduChat (AI-Powered Chat):** Interactive chat UI, back-end integration with Gemini API, message history.  
- **File Storage:** Upload/download RPP and assignment files, version control, secure URLs.  
- **Notifications & Caching:** Redis for session and schedule caching; FCM/WhatsApp for alerts.  
- **Theming & UI Components:** Light/dark mode, Shadcn UI components library, Tailwind CSS styling.  
- **DevOps & Containerization:** Docker Compose for local development and production parity.

## 5. Tech Stack & Tools
- **Frontend:** Next.js (App Router), TypeScript, Shadcn UI, Tailwind CSS.  
- **Authentication:** NextAuth.js or custom JWT strategy with RBAC middleware.  
- **Backend & API:** Next.js API Routes (Node.js + TypeScript).  
- **Database & ORM:** PostgreSQL + Prisma ORM (26-entity schema).  
- **AI Integration:** Gemini API (Google’s LLM), with exponential backoff logic in `/lib/gemini.ts`.  
- **Cache & Storage:** Redis (`/lib/redis.ts`) for caching; Google Cloud Storage or Firebase Storage (`/lib/storage.ts`).  
- **Notifications:** FCM or WhatsApp API clients.  
- **Containerization:** Docker & Docker Compose.  
- **IDE Plugins (Optional):** Cursor for code AI assistance, Windsurf for in-editor documentation.

## 6. Non-Functional Requirements
- **Performance:** API responses <200ms for standard CRUD; initial page load <2s on 3G.  
- **Security:** HTTPS everywhere; secure JWT storage; server-side validation; RBAC enforced on all endpoints.  
- **Scalability:** Horizontal scaling via stateless API routes; Redis caching layer.  
- **Reliability:** 99.9% uptime; retry with exponential backoff for AI calls; centralized error logging.  
- **Usability & Accessibility:** WCAG AA compliance; responsive design; clear error messages.  
- **Compliance:** GDPR-style data privacy; secure storage of student records and files.

## 7. Constraints & Assumptions
- **Constraints:** Gemini API rate limits and costs; PostgreSQL availability; Redis must be provisioned.  
- **Assumptions:** User roles are predefined and mutually exclusive. Deployment environment supports Docker. Environment variables (`.env`) manage secrets. All AI interactions go through a controlled service layer.

## 8. Known Issues & Potential Pitfalls
- **AI Rate Limits:** Exceeding Gemini API quotas may cause failures.  
  _Mitigation_: Implement client-side exponential backoff and server-side queuing.  
- **ORM Migration:** Converting from Drizzle to Prisma requires careful data migration.  
  _Mitigation_: Write migration scripts and test against staging data.  
- **Cache Inconsistency:** Redis stale data could show outdated schedules.  
  _Mitigation_: Use short TTLs and invalidate on updates.  
- **File Storage Quotas:** Cloud storage costs can spike with heavy uploads.  
  _Mitigation_: Enforce file size limits and archival policies.  
- **Concurrent Edits:** Two Kurikulum users editing the same schedule may conflict.  
  _Mitigation_: Implement optimistic locking or edit-locks in the API.

---
This PRD provides a clear, unambiguous blueprint for the EduBot project. It describes what to build, what to postpone, the user journey, and all core technical details needed for the next phases of design and implementation.