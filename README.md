# Crown Way International — Full-Stack Web Application

Full-stack web application for **Crown Way International** (Gulf Recruitment, Visa Services, Passport Support & Travel Consultancy) built with **React + Vite + Tailwind CSS** and **Node.js + Express + SQLite**.

## Project Structure

- `server/` — Node.js + Express REST API + SQLite (`node:sqlite`) + JWT Auth + File Uploads
- `client/` — React Frontend (Public Website + Protected Admin CMS Panel)

## Running Locally

### 1. Start Backend (`http://localhost:5000`)
```powershell
cd server
npm run dev
```

### 2. Start Frontend (`http://localhost:5173`)
```powershell
cd client
npm run dev
```

## Default Admin Login
- **URL:** `http://localhost:5173/admin/login`
- **Email:** `admin@crownway.com`
- **Password:** `Admin@123` (Change this immediately inside **Website & About CMS** -> **Change Admin Password** or `server/.env`)
