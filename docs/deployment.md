# Deployment Guide — SmartxPOS Pro

## Vercel Deployment
- **Frontend (`smartxpos-pro.vercel.app`):** Root `frontend`, build `npm run build`, `VITE_API_URL` pointing to backend API.
- **Backend (`smartxpos-pro-backend.vercel.app`):** Root `backend`, configured via `vercel.json`. Keep `.env` out of Git; set `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, `ALLOWED_ORIGINS`, and `DEMO_LOGIN_ENABLED` in Vercel Project Settings.

## Docker Compose
- Uses `mongo` (with healthcheck & volume), `seed`, `backend`, and `frontend` services defined in `docker-compose.yml`.

## Post-Deploy Checklist
- Verify demo login works on live URL
- Confirm FEFO batch deduction, dues, and loyalty points persist in MongoDB
- Confirm `storeId` scoping blocks cross-store access