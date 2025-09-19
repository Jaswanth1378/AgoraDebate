# Project Agora - AI-Powered Multi-Agent Debate Platform

## Overview

Project Agora is a sophisticated AI-powered debate platform that orchestrates multi-agent discussions between different AI personas. The system features two distinct AI agents - Dr. Scientist (evidence-based, empirical reasoning) and Prof. Philosopher (ethical, conceptual reasoning) - who engage in structured debates on user-submitted topics. An AI judge evaluates the arguments and provides analysis throughout the debate process.

The platform provides real-time streaming of debate content, comprehensive session management, and a polished user interface for observing and managing AI debates. It's built as a full-stack application with a React frontend and Express backend, featuring real-time communication through Server-Sent Events (SSE).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite for build tooling
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query for server state, React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Real-time Communication**: Custom SSE (Server-Sent Events) hook for streaming debate updates

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints with real-time SSE streaming
- **Storage**: In-memory storage implementation (prepared for database integration)
- **AI Integration**: OpenAI GPT-5 for agent responses and debate judging
- **Agent System**: Persona-based AI agents with distinct personalities and reasoning styles
- **Session Management**: Debate session lifecycle with status tracking and message history

### Data Storage Design
- **Database**: Configured for PostgreSQL with Drizzle ORM
- **Schema**: Three main entities - users, debate sessions, and debate messages
- **In-Memory Fallback**: Memory-based storage for development and testing
- **Session Persistence**: Debate state, messages, and judgments stored with full audit trail

### Real-time Communication
- **Protocol**: Server-Sent Events for unidirectional streaming from server to client
- **Event Types**: Message updates, status changes, judgment results, and completion notifications
- **Connection Management**: Automatic reconnection handling and connection status tracking

### AI Agent System
- **Agent Personas**: Dr. Scientist (empirical, data-driven) and Prof. Philosopher (ethical, conceptual)
- **Debate Flow**: Multi-round structured debates with opening arguments and responses
- **AI Judge**: Separate AI instance that evaluates arguments and provides scoring
- **Response Generation**: Context-aware responses considering previous arguments and debate history

## External Dependencies

### AI Services
- **OpenAI API**: GPT-5 model for generating agent responses and judgment analysis
- **API Key Management**: Environment-based configuration for OpenAI authentication

### Database
- **Neon Database**: PostgreSQL serverless database (@neondatabase/serverless)
- **Drizzle ORM**: Type-safe database operations and schema management
- **Migration Support**: Database schema versioning with Drizzle Kit

### UI and Styling
- **Shadcn/ui**: Comprehensive component library with Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Icon library for consistent visual elements
- **Fonts**: Google Fonts integration (Open Sans, Georgia, Menlo)

### Development Tools
- **Vite**: Fast build tool with HMR and TypeScript support
- **TypeScript**: Strong typing throughout frontend and backend
- **ESBuild**: Production bundling for server code
- **Replit Integration**: Development environment plugins and utilities

### Runtime Dependencies
- **Express Session**: Session management with PostgreSQL store integration
- **CORS Support**: Cross-origin request handling for API endpoints
- **Date Formatting**: Date-fns for consistent date manipulation
- **Validation**: Zod schemas for runtime type validation and API contracts