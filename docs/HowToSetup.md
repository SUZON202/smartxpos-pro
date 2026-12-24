# SmartxPOS Pro — Setup & Deployment Guide

## 1. VPS + Node.js + MongoDB Setup
- Install Node.js (LTS) and MongoDB (or use MongoDB Atlas).
- Configure `backend/.env` with `MONGO_URI`, `JWT_SECRET`, `PORT=5000`, and `ALLOWED_ORIGINS`.
- Configure `frontend/.env` with `VITE_API_URL`.

## 2. PM2 + Nginx + SSL Setup
- Run the backend under PM2 (`pm2 start backend/server.js --name smartxpos-api`).
- Reverse-proxy `/api` via Nginx and enable HTTPS with Certbot/SSL.

## 3. Docker Compose Setup
- From the project root (`Retail - Pharmacy`), run:
  ```bash
  docker compose up --build -d