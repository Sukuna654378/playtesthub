# PlayTestHub Development Changelog

This document summarizes the significant architectural and UI improvements made to the PlayTestHub platform to finalize the Tester access flow and refine the user experience.

## 🚀 Key Feature: Tester Access & Discovery Center

We have fully implemented the end-to-end workflow for game testers, allowing developers to reach their audience and testers to provide value immediately.

*   **Game Discovery**: Every project marked as `public` by a developer now automatically appears in the **Tester Dashboard** discovery feed.
*   **Discovery Feed**: A new, highly interactive dashboard for testers to browse available games with search and genre filtering.
*   **Direct Playtest Uplink**: Testers can now click "Playtest This Game" to access a project-specific detail page tailored for testing.
*   **Join Session Flow**: Testers can join active playtest sessions with a single click, taking them to the build download and feedback submission page.

## 🛡️ Enhanced RBAC & Security

The Role-Based Access Control system has been hardened to prevent unauthorized access while easing the workflow for testers.

*   **Adaptive Middleware**: The `requireRole` middleware was updated to support multiple roles, enabling shared access to project views for both developers and testers.
*   **Service-Role Synchronization**: Resolved "Visitor Stale Role" issues by implementing a server-side API (`/api/me/role`) that bypasses client-side RLS caching. 
*   **Automatic Role Refresh**: The visitor application screen now automatically polls for approval status, redirecting users once an admin accepts their request.

## 🎨 Premium Dark Mode Refinement

The platform has been visually overhauled to provide a cohesive, high-end "Deep Slate" dark theme across all modules.

*   **Consistent Palette**: Utilization of `slate-900`/`slate-950` for depth, accompanied by `indigo` and `rose` accents for interactivity.
*   **High-Contrast UI**: All cards, inputs, and borders were refined to ensure sharp visibility and modern aesthetics.
*   **Adaptive Component Headers**: Page headers and layouts now adapt their colors and iconography based on the user's current role and theme preference.

## 🛠️ API & Infrastructure Updates

*   **`pages/api/projects/[id].ts`**: Now allows `tester` access for public projects and dynamically filters out developer-only data like AI reports.
*   **`pages/api/builds`**: Updated to allow testers to fetch builds for any project they have permission to view.
*   **Session Management**: Improved token handling for session joins, ensuring testers are routed to the correct feedback forms.

---

### File Overview of Major Changes

| Component | Files Modified | Description |
| :--- | :--- | :--- |
| **Tester Experience** | `app/tester/page.tsx`, `app/project/[id]/page.tsx` | Discovery feed and adaptive project detail view. |
| **Auth & RBAC** | `middleware/requireRole.ts`, `context/UserContext.tsx`, `app/api/me/role/route.ts` | Multi-role support and server-side role fetching. |
| **Aesthetics** | `app/layout.tsx`, `components/Sidebar.tsx`, `app/dashboard/page.tsx` | Dark mode synchronization and structural refinements. |
| **API Layer** | `pages/api/projects/[id].ts`, `pages/api/builds/index.ts` | Permissions updates for public project access. |
