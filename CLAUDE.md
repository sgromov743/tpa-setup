# Deployment

This project is deployed to GitHub Pages as a static export (`output: 'export'`) with `basePath: '/tpa-setup'`. Next.js server features are unavailable; routes and data must be statically renderable at build time.

Before completing any task that changes project files, run `npx tsc --noEmit` and resolve all TypeScript errors.
