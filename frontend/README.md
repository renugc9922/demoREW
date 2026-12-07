# WorkForge Frontend

React + TypeScript + Vite foundation for the WorkForge Owner/Management web application. Tailwind CSS is configured through the Vite plugin.

## Commands

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd run build
npm.cmd run test
```

Requires Node.js 20.19+ or 22.12+ and npm. Run `npm.cmd install` when updating dependencies to refresh `package-lock.json`; use `npm.cmd ci` for reproducible installs from the lockfile.

React Router is available for page routing. Vitest, jsdom, and React Testing Library are configured for component tests; add test files before running the test command.

Feature implementation and application routing will be added in later phases.

