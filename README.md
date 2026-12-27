# SmartxPOS Pro (Retail & Pharmacy)

Full-stack MERN + Firebase/JWT Point-of-Sale and batch/inventory management system with FEFO expiry tracking, dues, and loyalty points.

## Live Demo
- Frontend: https://smartxpos-pro.vercel.app
- Backend API: https://smartxpos-pro-backend.vercel.app

## Quick Start (Local / Docker)
1. Copy `backend/.env.example` to `backend/.env` and fill `MONGODB_URI`, `JWT_SECRET`, and CORS origins.
2. Run tests: `npm --prefix backend test`
3. Start stack: `docker compose up -d --build`
4. Seed indexes & sample data (near-expiry batches, dues, loyalty): `node database/indexes.js && node database/seed.js`

## Dependency Audit
- Backend (`backend/package-lock.json`): `npm audit --omit=dev` — 0 vulnerabilities
- Frontend (`frontend/package-lock.json`): `npm audit --omit=dev` — 0 vulnerabilities