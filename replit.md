# سوار طويق | Tuwaiq Bracelet - Security Operations Center

## Overview

This is a real-time security monitoring simulation platform (سوار طويق - Tuwaiq Bracelet) that tracks security officers' vital signs and status. The application serves as a Security Operations Center (SOC) dashboard displaying biometric data, location tracking, and emergency alerts for security personnel in real-time.

The platform is built as a full-stack TypeScript application with an Arabic RTL interface, featuring a tactical map view, vital signs monitoring (heart rate, body temperature, blood pressure), and SOS alert management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS v4 with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for UI animations
- **Charts**: Recharts for data visualization
- **Build Tool**: Vite with custom plugins for Replit integration

The frontend follows a component-based architecture with:
- Pages in `client/src/pages/`
- Reusable UI components in `client/src/components/ui/`
- Custom hooks in `client/src/hooks/`
- Utility functions in `client/src/lib/`

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **HTTP Server**: Node.js native HTTP server
- **API Pattern**: RESTful API endpoints under `/api/`
- **Database ORM**: Drizzle ORM with PostgreSQL dialect

The server uses a storage abstraction layer (`server/storage.ts`) that implements an `IStorage` interface, allowing for easy swapping of storage implementations.

### Data Storage
- **Database**: PostgreSQL (configured via DATABASE_URL environment variable)
- **Schema Location**: `shared/schema.ts` - shared between frontend and backend
- **Migrations**: Drizzle Kit with output to `./migrations`

Database tables:
- `officers` - Security officer profiles (name, badge, blood type, unit, status)
- `eventLogs` - Activity logs for each officer
- `sosAlerts` - Emergency alerts with GPS coordinates and vital signs

### Shared Code
The `shared/` directory contains code used by both frontend and backend:
- Schema definitions with Drizzle ORM
- Zod validation schemas generated from Drizzle schemas
- Type exports for Officers, EventLogs, and SosAlerts

### Path Aliases
- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`
- `@assets` → `attached_assets/`

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Database queries and schema management
- **connect-pg-simple**: PostgreSQL session store (available but may not be in use)

### UI Framework
- **shadcn/ui**: Pre-built accessible components using Radix UI primitives
- **Radix UI**: Full suite of headless UI primitives (dialog, dropdown, toast, etc.)
- **Tailwind CSS v4**: Utility-first CSS with CSS variables for theming
- **Lucide React**: Icon library

### Fonts (External)
- Cairo (Arabic font)
- JetBrains Mono (monospace)
- Rajdhani (display font)
- Loaded from Google Fonts CDN

### Development Tools
- **Vite**: Development server with HMR
- **esbuild**: Production bundling for server
- **TypeScript**: Full type checking across the stack
- **Replit Plugins**: Dev banner, cartographer, runtime error overlay