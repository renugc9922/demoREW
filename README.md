<<<<<<< HEAD
# WorkForge

WorkForge is an integrated workforce, production, and operations management system for manufacturing and workplace environments.

This repository contains the Owner/Management web application and an Employee Portal UI at `/employee/*`. The Employee Portal currently uses local demo data. Worker mobile applications, machine/PLC/IoT integration, authentication, backend functionality, and database schema design are intentionally out of scope for this phase.

## Prerequisites

- Node.js 20.19+ or 22.12+
- Java 21 JDK (required for the backend)
- PostgreSQL (needed for local persistence development)

## Run locally

Frontend:

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

To create or refresh `frontend/package-lock.json` after changing dependencies, run `npm.cmd install`. Use `npm.cmd ci` for a clean install from the committed lockfile.

Build the frontend with `npm.cmd run build`.

Run frontend tests with `npm.cmd run test` after adding test files.

Backend:

```powershell
cd backend
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21.0.12' # Example: set this to your local JDK 21 installation
.\mvnw.cmd spring-boot:run
```

The backend requires a Java 21 JDK. Set `JAVA_HOME` to your local JDK 21 installation before running the wrapper; the path above is an example. The checked-in Maven Wrapper pins Maven 3.9.16 and verifies its distribution checksum; the first run downloads Maven into the user's Maven cache.

Database settings are read from environment variables. See `.env.example` for the local development variable names; Spring Boot does not load that file automatically, so set the values in your terminal or IDE run configuration.

The frontend starts at the URL printed by Vite (normally `http://localhost:5173`). The backend is configured for `http://localhost:8080`.

## Repository layout

- `frontend/` — React, TypeScript, Vite, and Tailwind CSS web application for Management and Employee Portal interfaces
- `backend/` — Spring Boot REST API foundation
- `database/` — Reserved for future schema and seed scripts
- `docs/` — Requirements, architecture, API, workflow, and UI documentation
- `infrastructure/` — Reserved for Docker, Nginx, and deployment assets
=======
# demoREW
Just for the team mates for the sharing purpose
>>>>>>> 9efbb3e443af18209fe59db69fcf5a3ef88015c8
