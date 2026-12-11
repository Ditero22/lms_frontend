# Web technology stack

React and TypeScript implement the single-page client. React Router maps browser routes, TanStack Query caches server state, Tailwind supplies shared tokens and component styles, and Lucide supplies icons. Three.js loads on demand for the Home robot, which has an image fallback. Vite builds the application.

During development Vite proxies /api/v1 to FastAPI. A configured FastAPI instance can serve the production web build with deep-link refresh support. The personal-use backend uses SQLite, Drizzle migrations and a single process for checkpointed AI builds. Expo is a separate mobile foundation with secure session storage and the same pinned HTTP contract.

Use npm test, npm run typecheck, npm run build and npm run test:reader in the web checkout. See the [test prerequisites](../../TESTING.md) and [deployment guide](../../DEPLOYMENT.md). Public HTTPS deployment and native signing require their own verification.
