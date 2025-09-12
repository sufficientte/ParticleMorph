# Overview

This is a React-based 3D particle animation system that showcases dynamic morphing between different shapes (logo, airplane, satellite, dashboard). The application combines React Three Fiber for 3D rendering with custom shader materials and physics simulations to create an interactive particle visualization platform.

The system features ultra-detailed particle morphing with 3000+ particles that transition smoothly between predefined shapes using advanced interpolation algorithms. It includes WebGL error handling, audio integration, and a responsive control interface.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React 18** with TypeScript for component-based UI development
- **React Three Fiber** for declarative 3D scene management and WebGL rendering
- **Vite** as the build tool with HMR (Hot Module Replacement) for development
- **Tailwind CSS** with shadcn/ui component library for styling and responsive design
- **Custom Hooks** pattern for particle animation state management and audio controls

## 3D Rendering System
- **WebGL-based** particle system with custom GLSL shaders for enhanced visual effects
- **Physics Engine** simulation for realistic particle movement and interactions
- **Shape Generators** that create mathematical representations of complex 3D forms
- **Error Boundary** implementation for graceful WebGL fallback when hardware acceleration is unavailable
- **Performance Optimization** through particle pooling and selective rendering

## State Management
- **Zustand** stores for global state management (game phase, audio controls)
- **React Context** for particle animation state and configuration
- **Custom Hook Architecture** for encapsulating complex animation logic and user interactions

## Audio Integration
- **Web Audio API** implementation for sound effects and background music
- **Audio Context Management** with mute/unmute functionality
- **Sound Asset Loading** with error handling for missing audio files

## Development Workflow
- **TypeScript** strict mode for type safety across 3D mathematics and shader operations
- **ESM Modules** throughout the application for modern JavaScript architecture
- **Development Server** with proxy configuration for seamless client-server integration

## Backend Architecture
- **Express.js** server with TypeScript for API endpoints and static file serving
- **Modular Route Structure** with placeholder for future API development
- **Development Integration** with Vite middleware for unified development experience

## Data Storage Design
- **Drizzle ORM** configured for PostgreSQL with type-safe database operations
- **Memory Storage** fallback implementation for development and testing
- **Schema Definition** with Zod validation for user management foundation
- **Migration System** ready for database schema evolution

# External Dependencies

## 3D Graphics and Animation
- **@react-three/fiber** - Core React renderer for Three.js
- **@react-three/drei** - Helper components and utilities for 3D scenes
- **@react-three/postprocessing** - Visual effects and post-processing pipeline
- **three** - 3D graphics library (peer dependency)
- **vite-plugin-glsl** - GLSL shader file support in build system

## UI Component Framework
- **@radix-ui/* components** - Accessible, unstyled UI primitives (40+ components)
- **Tailwind CSS** - Utility-first CSS framework for responsive design
- **class-variance-authority** - Type-safe variant management for components
- **lucide-react** - Icon library for consistent visual elements

## Database and Backend
- **@neondatabase/serverless** - PostgreSQL-compatible serverless database driver
- **drizzle-orm** - Type-safe ORM with migration support
- **drizzle-kit** - Database toolkit for schema management and migrations

## Development and Build Tools
- **Vite** - Fast build tool with native ESM support
- **TypeScript** - Static type checking for enhanced developer experience
- **tsx** - TypeScript execution for development server
- **esbuild** - Fast JavaScript/TypeScript bundler for production builds

## State Management and Utilities
- **zustand** - Lightweight state management for global application state
- **@tanstack/react-query** - Server state management and caching
- **zod** - Runtime type validation and schema definition
- **date-fns** - Date manipulation utilities
- **nanoid** - Secure, URL-safe unique ID generation

## Audio and Media
- **Web Audio API** (browser native) - Audio processing and playback
- **Audio file support** - MP3, OGG, WAV format handling through Vite configuration

## Development Environment
- **@replit/vite-plugin-runtime-error-modal** - Enhanced error reporting in development
- **Replit hosting platform** - Cloud development and deployment environment