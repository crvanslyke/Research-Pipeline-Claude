# Research Pipeline Tracker

## Project Status: READY FOR VERCEL DEPLOYMENT ✅

A full-stack Kanban-style research project management app with drag-and-drop functionality, deadline tracking, and task progress management.

## Completed Features
- ✅ Kanban board with 8 research stages (Idea → Published)
- ✅ Drag-and-drop between stages using dnd-kit
- ✅ Deadline tracking with color-coded urgency (red/orange/yellow)
- ✅ Task progress tracking with checkboxes and progress bars
- ✅ PostgreSQL database with Drizzle ORM
- ✅ Clerk authentication (migrated from Replit Auth for Vercel compatibility)
- ✅ User-specific project data persistence
- ✅ API backend with CRUD operations
- ✅ Landing page for unauthenticated users
- ✅ Dashboard for authenticated users with logout button
- ✅ Admin page with sortable table columns and CSV export
- ✅ Bulk project import functionality

## Architecture
- **Frontend**: React with Vite, Wouter routing, Radix UI components, Tailwind CSS
- **Backend**: Express.js with Clerk authentication
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Clerk (@clerk/clerk-react, @clerk/express) with Bearer token auth

## Tech Stack
- Node.js with TypeScript
- React 18 + Vite
- TailwindCSS for styling
- Drizzle ORM for database
- React Query for API data fetching
- Radix UI for accessible components
- dnd-kit for drag-and-drop
- Clerk for authentication

## Environment Variables for Deployment
Required for Vercel deployment:
- `CLERK_SECRET_KEY` - Clerk secret key (server-side)
- `CLERK_PUBLISHABLE_KEY` - Clerk publishable key (server-side)
- `VITE_CLERK_PUBLISHABLE_KEY` - Clerk publishable key (client-side)
- `DATABASE_URL` - PostgreSQL connection string

## Recent Changes (Jan 24, 2026)
- Migrated authentication from Replit Auth to Clerk for Vercel compatibility
- Updated API client to use Bearer tokens with Clerk authentication
- Added loading state while Clerk initializes
- Implemented sortable table columns in Admin page
- Enhanced CSV export with proper field escaping
- Fixed Admin button visibility issue
- Added Vercel serverless functions (api/ folder) for deployment
- Created vercel.json configuration for proper routing

## How to Deploy to Vercel
1. Push code to GitHub
2. Import repository in Vercel
3. Set environment variables:
   - `CLERK_SECRET_KEY` - Clerk secret key
   - `CLERK_PUBLISHABLE_KEY` - Clerk publishable key
   - `VITE_CLERK_PUBLISHABLE_KEY` - Clerk publishable key (for frontend)
   - `DATABASE_URL` - PostgreSQL connection string from Replit Production database
4. Deploy
