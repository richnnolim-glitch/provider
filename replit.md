# Provider Database

## Overview

Provider Database is a data-heavy productivity tool for managing and viewing phone numbers organized by provider, country, and application. The application uses a file-based storage system to maintain a hierarchical structure of providers → countries → apps → phone numbers. It features a modern React frontend with a clean, utility-focused design system built on shadcn/ui components, and a lightweight Express.js backend that serves the data through REST APIs.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript
- Vite as the build tool and dev server
- Wouter for client-side routing
- TanStack Query (React Query) for server state management
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for styling with a custom design system

**Design System:**
- **Approach:** Utility-focused design prioritizing information clarity over decoration
- **Theme:** Dark mode as primary with light mode support via theme provider
- **Typography:** Inter/system-ui for UI elements, JetBrains Mono/Monaco for data display
- **Color System:** Custom HSL-based color palette with CSS variables for both dark and light modes
- **Component Philosophy:** Clean, uncluttered layouts emphasizing fast visual scanning and data discovery

**Key UI Components:**
- **AppSidebar:** Hierarchical navigation tree showing providers → countries → apps structure using collapsible menus
- **NumbersList:** Main data display component showing phone numbers with copy-to-clipboard functionality
- **UploadForm:** Data entry interface supporting both JSON file upload and manual number entry
- **SearchBar:** Client-side filtering for quick data discovery
- **ConnectionStatus:** Visual indicator for system connectivity
- **ThemeToggle:** Dark/light mode switcher

**State Management:**
- React Query for all API data fetching with aggressive caching (staleTime: Infinity)
- Local React state for UI interactions and client-side filtering
- Theme state persisted to localStorage

### Backend Architecture

**Technology Stack:**
- Node.js with Express.js
- TypeScript with ES modules
- File-based storage system (no database)
- Zod for schema validation

**API Design:**
- RESTful endpoints following resource-based patterns
- `/api/structure` - Returns complete provider/country/app hierarchy
- `/api/data/:provider/:country/:app` - Returns phone numbers for specific path
- `/api/upload` - Accepts new phone number data via POST

**Storage System:**
- **Pattern:** File-based hierarchical storage in `data/` directory
- **Structure:** `data/[provider]/[country]/[app].json`
- **Security:** Path traversal protection with segment validation (alphanumeric, hyphens, underscores, spaces only)
- **Format:** JSON files containing arrays of phone numbers

**Rationale for File-Based Storage:**
- Simple deployment without database provisioning
- Easy backup and version control of data
- Sufficient for the scale and access patterns of this application
- Human-readable data format for manual inspection/editing

**Error Handling:**
- 400 for validation errors and invalid paths
- 404 for missing data
- 500 for server errors
- Comprehensive path traversal detection with validation

### Build & Deployment

**Development:**
- Vite dev server with HMR for frontend
- tsx for TypeScript execution on backend
- Middleware mode integration between Express and Vite

**Production:**
- Vite builds frontend to `dist/public`
- esbuild bundles backend to `dist/index.js`
- Static file serving from Express
- Single-server deployment model

## External Dependencies

### UI Libraries
- **Radix UI:** Headless component primitives for accessibility and keyboard navigation
- **shadcn/ui:** Pre-built component library using Radix primitives and Tailwind
- **Lucide React:** Icon library for consistent iconography
- **class-variance-authority & clsx:** Utility for managing component variants and conditional classes

### Routing & Data Fetching
- **Wouter:** Lightweight client-side routing (React Router alternative)
- **TanStack Query (v5):** Server state management with caching and invalidation

### Form & Validation
- **React Hook Form:** Form state management
- **Zod:** Runtime type validation for API payloads
- **@hookform/resolvers:** Integration between React Hook Form and Zod

### Development Tools
- **Vite:** Build tool and dev server
- **esbuild:** Production backend bundler
- **TypeScript:** Type safety across frontend and backend
- **Tailwind CSS:** Utility-first CSS framework
- **PostCSS & Autoprefixer:** CSS processing

### Database (Configured but Not Used)
- **Drizzle ORM & drizzle-kit:** ORM configured for PostgreSQL via `drizzle.config.ts`
- **@neondatabase/serverless:** Neon database driver
- **Note:** Database configuration exists but application currently uses file-based storage

### Replit-Specific
- **@replit/vite-plugin-runtime-error-modal:** Development error overlay
- **@replit/vite-plugin-cartographer:** Development tooling
- **@replit/vite-plugin-dev-banner:** Development banner

### Other Dependencies
- **date-fns:** Date formatting utilities
- **nanoid:** Unique ID generation
- **express:** Web server framework
- **connect-pg-simple:** PostgreSQL session store (configured but may not be actively used)