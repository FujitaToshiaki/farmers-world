# Overview

This is a full-stack web application featuring a 2D farming simulation game built with React, TypeScript, and Express. The game allows players to manage a soybean farm with EarthBound-inspired pixel art aesthetics. Players can plant seeds, harvest crops, remove weeds, and manage their inventory while navigating around a tile-based farm environment.

The application uses a modern stack with Vite for frontend bundling, Drizzle ORM for database management with PostgreSQL, and includes comprehensive UI components built with Radix UI primitives and Tailwind CSS for styling.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Build Tool**: Vite with hot module replacement for development
- **State Management**: Zustand with subscribeWithSelector middleware for game state and audio management
- **Styling**: Tailwind CSS with custom design system variables and Radix UI component primitives
- **Game Rendering**: HTML5 Canvas with custom 2D rendering engine for tile-based graphics

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Development**: tsx for TypeScript execution during development
- **Production Build**: esbuild for server bundling with ESM format
- **API Structure**: RESTful endpoints prefixed with /api (currently minimal implementation)
- **Storage Interface**: Abstracted storage layer with in-memory implementation (MemStorage class)

## Game Engine Design
- **Tile-Based System**: 32x32 pixel tiles with neighbor-aware rendering for seamless map appearance
- **Game Loop**: 100ms update interval for crop growth, weed spawning, and player movement
- **State Management**: Centralized game state with player position, inventory, map data, and statistics
- **Input Handling**: Keyboard controls for movement and mouse clicks for farm interactions

## Database Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: User management system with username/password authentication structure
- **Migrations**: Configured migration system outputting to ./migrations directory
- **Connection**: Environment-based DATABASE_URL configuration with Neon Database serverless driver

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe database ORM with PostgreSQL support
- **express**: Web application framework for API endpoints
- **react**: Frontend UI library with hooks and modern patterns
- **vite**: Fast build tool and development server

### UI Component System
- **@radix-ui/react-***: Comprehensive set of unstyled, accessible UI primitives
- **tailwindcss**: Utility-first CSS framework with custom design tokens
- **class-variance-authority**: Type-safe component variant management
- **clsx**: Conditional className utility for dynamic styling

### Game Development Tools
- **@react-three/drei**: React Three Fiber utilities (though primarily using 2D canvas)
- **@react-three/fiber**: React renderer for Three.js (prepared for 3D features)
- **vite-plugin-glsl**: GLSL shader support for potential visual effects

### Development and Build Tools
- **typescript**: Static type checking and enhanced developer experience
- **tsx**: TypeScript execution for development workflow
- **esbuild**: Fast JavaScript bundler for production builds
- **@replit/vite-plugin-runtime-error-modal**: Enhanced error reporting in development

The architecture supports both development and production environments with proper environment variable management, hot reloading during development, and optimized builds for production deployment.