# SmartxPOS Pro Deployment Guide

## Architecture & Live Endpoints
- **Frontend (Vercel):** https://smartxpos-pro.vercel.app/
- **Backend (Vercel):** https://smartxpos-pro-backend.vercel.app
- **Database:** MongoDB Atlas
- **Repository:** https://github.com/SUZON202/smartxpos-pro

## Environment Variables
### Backend (`backend/.env` / Vercel Project Settings)
- `MONGO_URI` — MongoDB Atlas connection string
- `PORT` — Server port (default: `5000`)
- `JWT_SECRET` — Secret key for authentication tokens
- `NODE_ENV` — `production`

### Frontend (`frontend/.env` / Vercel Project Settings)
- `VITE_API_URL` — Backend base URL (`https://smartxpos-pro-backend.vercel.app`)

## Local Setup & Run
1. Install dependencies in `backend` and `frontend`:
   - `cd backend && npm ci`
   - `cd ../frontend && npm ci`
2. Configure environment variables from `backend/.env.example` and frontend `.env` (never commit real `.env` files or secrets).
3. Start the backend server:
   - `cd backend && npm start`
4. Run the frontend in development or production build:
   - `cd frontend && npm run dev`
   - `cd frontend && npm run build`

## Database Indexes & Seed
- Ensure MongoDB indexes before heavy traffic using `database/indexes.js` (`ensureIndexes()`) and `database/schema-indexes.js`.
- Seed initial demo data with `database/seed.js` if starting from an empty database.

## Verification Checklist
- Confirm `GET /api/products` and `GET /api/batches` return HTTP 200.
- Test POS billing, FEFO batch/expiry deduction, customer due/loyalty balances, and receipt output on `https://smartxpos-pro.vercel.app/`.
- Exclude `node_modules`, `dist`, `build`, and `.env` when creating the Vibe96 submission ZIP archive.