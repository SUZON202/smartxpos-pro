# How to Setup — SmartxPOS Pro

- Live Frontend: https://smartxpos-pro.vercel.app
- Live Backend API: https://smartxpos-pro-backend.vercel.app

## Backend
1. `cd backend && npm install`
2. Set `MONGO_URI` and `PORT` in your environment.
3. Run `npm start` or `node server.js`.

## Frontend
1. `cd frontend && npm install`
2. Set `VITE_API_URL=https://smartxpos-pro-backend.vercel.app`
3. Run `npm run dev` or `npm run build`.
