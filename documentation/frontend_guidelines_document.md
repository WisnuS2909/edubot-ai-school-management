# Frontend Guidelines for EduBot AI-Powered School Management System

This document outlines the frontend architecture, design principles, styling, component structure, state management, routing, performance optimizations, and testing approaches for the EduBot project. It uses simple, everyday language so that anyone—even without a deep technical background—can understand how the frontend is put together and why.

## 1. Frontend Architecture

### 1.1 Overview
- The frontend is built with **Next.js** (App Router) for fast page loads, clear file-based routing, and seamless server-side rendering (SSR).
- We use **TypeScript** throughout to catch mistakes early and keep types consistent between frontend, backend, and database.
- **Tailwind CSS** handles styling in a utility-first way, and **Shadcn UI** provides ready-made, accessible components (buttons, forms, tables) that we can customize.

### 1.2 Scalability, Maintainability, Performance
- **Modular Code Structure**: Pages live in `/app`, UI components in `/components`, and shared logic in `/lib` or `/services`. This makes it easy to add features as the project grows.
- **Component-Based Design**: Breaking the UI into self-contained pieces means we can reuse code, fix bugs in one place, and scale without turning files into monoliths.
- **Server-Side Rendering & Incremental Static Regeneration**: Next.js SSR delivers fast initial loads for dashboards, while caching/static options improve repeat visits.
- **Type Safety**: TypeScript plus **Prisma ORM** on the backend side (via `/lib/prisma.ts`) ensures consistent data shapes and fewer runtime errors.

## 2. Design Principles

### 2.1 Key Principles
1. **Usability**: Every page and component should be easy to navigate, with clear labels and feedback on interactions.
2. **Accessibility**: We follow WCAG guidelines—semantic HTML, proper contrast ratios, and keyboard navigation support.
3. **Responsiveness**: The layout adapts gracefully from mobile to desktop, ensuring everyone has a good experience, no matter the device.
4. **Consistency**: A unified look and feel across features builds user trust and eases onboarding.

### 2.2 Applying Principles
- **Navigation**: A sidebar highlights the current section and hides irrelevant links based on your role (Kurikulum, Guru, or Siswa).
- **Forms and Feedback**: Every form input provides instant validation and clear error messages.
- **Color and Contrast**: Colors are chosen to meet AA contrast levels, helping users with visual impairments.

## 3. Styling and Theming

### 3.1 Styling Approach
- **Tailwind CSS** as a utility-first framework for fast styling right in your JSX.
- **CSS Methodology**: We follow a functional approach with Tailwind rather than traditional BEM/SMACSS. When custom CSS is necessary, we encapsulate it in component-scoped files.
- **Shadcn UI** provides a component library styled with Tailwind, so we maintain a coherent design system without reinventing basics.

### 3.2 Theming
- Built-in **light** and **dark** modes toggle automatically based on user preference or system setting.
- Theme preferences are stored in local storage and applied via a React Context provider.

### 3.3 Visual Style
- **Overall Style**: Modern, flat design with subtle shadows and smooth transitions. Glassmorphism is used sparingly in modals or cards to highlight important content.
- **Primary Palette**:
  • Primary: #3B82F6 (blue)
  • Secondary: #6366F1 (indigo)
  • Accent: #F59E0B (amber)
  • Background (light): #F9FAFB, (dark): #1F2937
  • Surface: #FFFFFF (light), #111827 (dark)
  • Text: #111827 (light), #F9FAFB (dark)
- **Font**: Inter or Roboto—both are clean, highly legible, and pair well with a modern interface.

## 4. Component Structure

### 4.1 Organization
- `/components/ui`: All shared UI primitives (buttons, dialogs, inputs) live here, imported from Shadcn UI.
- `/components/app-sidebar.tsx`: Renders navigation links based on user role.
- `/components/auth-buttons.tsx`: Shows login/logout buttons depending on session state.
- Feature-specific pages and components sit under `/app/(dashboard)/kurikulum`, `/app/(dashboard)/guru`, and `/app/(dashboard)/siswa`.

### 4.2 Benefits
- Reusing components avoids duplication and keeps styling consistent.
- Clear folder conventions make it easy for new developers to find or add features without guesswork.

## 5. State Management

### 5.1 Client State
- **React Context API** manages theme and authentication state globally.

### 5.2 Server State & Data Fetching
- **React Query (TanStack Query)** handles data fetching, caching, and background updates for API data (schedules, grades, chat messages).
- Queries are defined per resource (e.g., `useSchedules`, `useGrades`), so components stay declarative and simple.

## 6. Routing and Navigation

### 6.1 Routing
- **Next.js App Router** provides file-based routing. Folders under `/app` correspond to URL paths.
- Dynamic routes (e.g., `/app/(dashboard)/guru/[classId]`) let us build detail pages easily.

### 6.2 Navigation Flow
1. Unauthenticated visitors see public pages or the login screen under `/app/(auth)`.
2. After login, role-based middleware redirects users to `/app/(dashboard)/[role]`.
3. The sidebar and header show links relevant to your role:
   - **Kurikulum**: Curriculum planning, schedule management, reports
   - **Guru**: Class management, grading, edu-chat
   - **Siswa**: Course materials, grades, chat

## 7. Performance Optimization

- **Code Splitting**: Next.js automatically splits code per page. We also lazy-load heavy components (charts, chat windows) with React’s `lazy` and `Suspense`.
- **Image Optimization**: We use Next.js `<Image>` component for responsive, optimized images.
- **Caching**: React Query caches API responses; Redis (backend) caches schedule data for faster server responses.
- **Asset Bundling**: Tailwind CSS is purged of unused styles in production, keeping CSS minimal.

## 8. Testing and Quality Assurance

### 8.1 Unit Tests
- **Jest** and **React Testing Library** for individual component tests (buttons, forms, sidebar behavior).

### 8.2 Integration Tests
- Test combinations of components and hooks using React Testing Library to verify interactions with React Query and Context.

### 8.3 End-to-End Tests
- **Playwright** or **Cypress** for full user flows: login, role-based routing, CRUD actions, chatting.

### 8.4 Continuous Integration
- Every pull request triggers linting, type-checking, and test suites in CI (e.g., GitHub Actions).
- We enforce a consistent code style with ESLint and Prettier.

## 9. Conclusion and Overall Frontend Summary

Edubot’s frontend is a modern, modular, and approachable codebase. By combining Next.js, TypeScript, Tailwind CSS, and Shadcn UI, we get a developer-friendly setup that:

- Scales easily with clear module boundaries
- Maintains a consistent, accessible, and responsive design
- Leverages SSR and caching for fast performance
- Ensures code quality through automated tests and type safety

These guidelines ensure that every developer—new or experienced—can understand the project’s structure, add new features confidently, and deliver a top-notch user experience for Kurikulum staff, Guru, and Siswa alike.