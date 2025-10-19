# Tech Stack Document for EduBot AI-Powered School Management System

This document outlines the technology choices made for the EduBot project, explaining each component in clear, everyday language. You don’t need a technical background to understand why we picked these tools and how they work together to deliver a modern, scalable, and secure school management system.

## 1. Frontend Technologies

We chose a set of tools that make building user interfaces fast, consistent, and responsive across devices.

- **Next.js (App Router)**  
  A React-based framework that handles page routing, server rendering, and static site generation. It ensures:
  - Fast page loads through server-side rendering (SSR) and smart caching
  - Built-in routing that matches our folder structure
  - Easy API route setup (no separate server)  

- **TypeScript**  
  A superset of JavaScript that adds type checking. It helps catch errors early and makes our code more predictable.  

- **Tailwind CSS**  
  A utility-first styling library that lets us build custom designs quickly without writing a lot of custom CSS.  

- **Shadcn UI**  
  A collection of ready-made React components (tables, forms, buttons, modals) styled with Tailwind. This accelerates building consistent, accessible interfaces for dashboards and forms.  

- **Light/Dark Theme Support**  
  Automatically switches UI between light and dark modes based on user preference, improving user comfort and accessibility.  

## 2. Backend Technologies

On the server side, we handle data storage, business logic, and API endpoints to support the frontend.

- **Next.js API Routes**  
  Built directly into Next.js. Each file under `/app/api` becomes an endpoint (for example, `/api/jadwal`). We use middleware to enforce who can access which data.  

- **Prisma ORM**  
  A modern Object-Relational Mapping tool that connects our code to a PostgreSQL database. It provides:
  - A typed schema (`schema.prisma`) for defining tables and relationships
  - An auto-generated client for safe database queries in TypeScript  

- **PostgreSQL**  
  A reliable, feature-rich open-source database for storing users, schedules, grades, lesson plans (RPPs), chat messages, and more.  

- **Authentication (NextAuth or JWT)**  
  We support user sign-up/sign-in with three roles (KURIKULUM, GURU, SISWA). Roles are embedded in tokens (either NextAuth sessions or JWTs), enabling role-based access control (RBAC) on every API route and page.  

- **Redis**  
  An in-memory data store used for caching frequently accessed data (schedules, leaderboards) and managing session or rate-limit data for higher performance.  

## 3. Infrastructure and Deployment

We set up a modern workflow for reliable code delivery, testing, and hosting.

- **Git & GitHub**  
  Version control with feature branches, pull requests, and code reviews to keep changes organized and maintain high code quality.  

- **Docker**  
  Containerizes the entire application (frontend, backend, database) to ensure the same environment runs locally and in production.  

- **CI/CD (GitHub Actions)**  
  Automated pipelines that:
  - Run tests on every pull request  
  - Build and lint code to catch errors early  
  - Deploy successful builds to our hosting platform  

- **Hosting Platform (Vercel or Google Cloud)**  
  - **Frontend & API**: Deployed on Vercel for seamless integration with Next.js, automatic SSL, and global edge caching.  
  - **Database**: Hosted on a managed PostgreSQL service (e.g., Google Cloud SQL) for high availability and backups.  

- **Environment Variable Management**  
  Sensitive keys (database URLs, API secrets) are stored securely in environment variables—never in code.  

## 4. Third-Party Integrations

To add specialized features quickly, we integrate a few external services.

- **Gemini API (AI/ML Engine)**  
  Powers AI features like schedule optimization, lesson plan generation, and chat assistant responses. We wrap calls in our own service module with retry logic (exponential backoff) for reliability.  

- **Cloud Storage (Google Cloud Storage or Firebase Storage)**  
  Stores uploaded files (lesson materials, assignments, RPP documents). Secure URLs and permissions ensure only authorized users can access files.  

- **Push Notifications (FCM or WhatsApp API)**  
  Sends real-time alerts to teachers, students, and parents about schedule changes, grade updates, or messages.  

- **Analytics (e.g., Google Analytics or Plausible)**  
  Tracks user engagement metrics to help improve the system over time.  

## 5. Security and Performance Considerations

We apply best practices to keep user data safe and ensure the application runs smoothly.

- **Authentication & Authorization**  
  - Secure sign-in flows with JWT or NextAuth  
  - Role-based access control (RBAC) on both API and UI layers  

- **Data Protection**  
  - HTTPS enforced on all endpoints  
  - Database connection strings and API keys protected in environment variables  

- **Performance Optimization**  
  - Server-side rendering (SSR) for critical pages  
  - Redis caching for heavy queries (schedules, leaderboards)  
  - CDN edge caching via Vercel or Cloudflare for static assets  

- **Error Handling & Logging**  
  - Centralized error handler for APIs  
  - Logging service (e.g., Sentry) to capture exceptions in production  

- **Testing Strategy**  
  - Unit tests for utility functions and services (AI calls, database queries)  
  - Integration tests for API endpoints  
  - End-to-end tests for key user flows (login, role-based navigation, file uploads)  

## 6. Conclusion and Overall Tech Stack Summary

We selected each technology to meet the project’s goals of speed, security, and scalability:

- **Next.js + React + TypeScript** for a modern, type-safe frontend with fast load times.  
- **Tailwind CSS + Shadcn UI** for consistent, accessible design with minimal custom CSS.  
- **Next.js API Routes + Prisma + PostgreSQL** for a unified codebase that handles frontend and backend seamlessly in TypeScript.  
- **Redis, Gemini API, Cloud Storage, Notifications** to power real-time features, AI assistance, and rich user experiences.  
- **Docker, GitHub Actions, Vercel/GCP** for reliable, repeatable deployments and developer efficiency.  

Together, these technologies form a robust foundation for building and scaling EduBot’s AI-powered school management platform, ensuring that teachers, students, and curriculum planners all have a fast, secure, and intuitive experience.