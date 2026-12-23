@"
# SmartxPOS Pro Deployment Guide

- Frontend (Vercel): https://smartxpos-pro.vercel.app/
- Backend (Vercel): https://smartxpos-pro-backend.vercel.app
- Database: MongoDB Atlas

## Environment Variables
- Backend: ``MONGO_URI``, ``PORT``, ``JWT_SECRET``
- Frontend: ``VITE_API_URL``

## Indexes
Run ``ensureIndexes()`` from ``database/indexes.js`` after connecting to MongoDB.
"@ | Out-File -FilePath ".\docs\deployment.md" -Encoding utf8