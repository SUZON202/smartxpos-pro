# How to Setup — SmartxPOS Pro

## Prerequisites
- Node.js >= 20
- npm
- MongoDB Atlas URI or Docker Desktop (for local `mongo:7` container)

## Environment Variables (`backend/.env.example`)
- `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`
- `CORS_ORIGIN`, `ALLOWED_ORIGINS` (keep aligned with frontend origin)
- `DEMO_LOGIN_ENABLED`, `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD`

## Database Indexes & Seeding
- Run `node database/indexes.js` (idempotent index creation)
- Run `node database/seed.js` to populate demo users, near-expiry batches, dues, and loyalty records

## Verification
- Backend unit tests: `npm --prefix backend test`
- Frontend build: `npm --prefix frontend run build`