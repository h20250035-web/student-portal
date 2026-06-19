# 🚀 Quick Start Guide - Transportation Management System

## Before You Start

### Step 1: Install MongoDB Community
If you haven't already installed MongoDB, download and install it:

**Download:** https://www.mongodb.com/try/download/community

**Installation:**
1. Run the installer
2. Select "Install MongoDB Community Server"
3. Select "Run MongoDB as a Service" (when prompted)
4. Complete the installation

### Step 2: Verify Installation
Open PowerShell and run:
```powershell
mongod --version
```

---

## How to Start the Application

### Automated Method (Recommended)

**Windows:**
Double-click: `start-system.bat`

This will:
1. ✅ Check if MongoDB is running
2. ✅ Start MongoDB service (if installed)
3. ✅ Start Backend server (port 5000)
4. ✅ Start Frontend application (port 3000)
5. ✅ Open browser to http://localhost:3000

### Manual Method

**Terminal 1 - Start MongoDB:**
```bash
mongod
```
Wait until you see: "Waiting for connections on port 27017"

**Terminal 2 - Start Backend:**
```bash
cd Backend
npm run dev
```
Wait until you see: `✅ MongoDB Connected successfully` and `✅ Server running on port 5000`

**Terminal 3 - Start Frontend:**
```bash
cd Frontend
npm run dev
```
Wait until you see: "Ready - started server on 0.0.0.0:3000"

---

## Access the Application

| Service | URL |
|---------|-----|
| **Frontend** | http://localhost:3000 |
| **Backend API** | http://localhost:5000 |
| **MongoDB** | localhost:27017 |

---

## First Login

1. Go to http://localhost:3000
2. Click "Create Account" to register as an Admin
3. Fill in all required fields
4. Click "Register"
5. You'll be logged in and redirected to the dashboard

---

## Troubleshooting

### Problem: Application won't start

**Check 1: Is MongoDB running?**
```powershell
# Run in PowerShell
Test-Connection -ComputerName localhost -Port 27017 -TcpTestSucceeds
```

If false, start MongoDB:
```powershell
net start MongoDB
# or use services.msc
```

**Check 2: Are the ports in use?**
```powershell
# Check port 5000 (Backend)
netstat -ano | findstr :5000

# Check port 3000 (Frontend)
netstat -ano | findstr :3000
```

If ports are in use, either:
- Kill the process: `taskkill /PID <pid> /F`
- Change the port in `.env` files

**Check 3: Are dependencies installed?**
```bash
cd Backend && npm install
cd Frontend && npm install
```

### Problem: Backend shows MongoDB Connection Error

Run the verification script:
```bash
cd Backend
node verify-mongo.js
```

This will tell you exactly what's wrong.

### Problem: Frontend keeps loading

1. Clear the browser cache (Ctrl+Shift+Delete)
2. Delete `Frontend/.next` folder
3. Restart the frontend: `npm run dev`

---

## File Structure

```
Login page/
├── Backend/
│   ├── .env                    # Database & security config
│   ├── config/db.js            # MongoDB connection
│   ├── server.js               # Express app
│   ├── routes/                 # API endpoints
│   ├── controllers/            # Business logic
│   ├── models/                 # Database schemas
│   └── package.json
│
├── Frontend/
│   ├── .env.local              # API URL config
│   ├── src/
│   │   ├── app/                # Next.js pages
│   │   ├── context/            # Auth context
│   │   ├── services/           # API calls
│   │   └── components/         # React components
│   └── package.json
│
├── STARTUP_GUIDE.md            # Full startup documentation
├── start-system.bat            # Automated startup script
└── check-mongodb.ps1           # MongoDB checker
```

---

## Production Deployment

For production, update:

1. **Backend `.env`:**
```
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/database
JWT_SECRET=generate-a-new-secure-secret
```

2. **Frontend `.env.production`:**
```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
```

3. **Backend `server.js`:**
```javascript
app.use(cors({ origin: "https://yourdomain.com" })); // Restrict CORS
```

---

## Getting Help

1. **Check logs:**
   - Backend logs: Terminal running `npm run dev`
   - Frontend logs: Browser console (F12)
   - MongoDB logs: Check MongoDB logs file

2. **Run verification:**
   - MongoDB: `cd Backend && node verify-mongo.js`
   - Backend: `curl http://localhost:5000/`
   - Frontend: `http://localhost:3000` should load

3. **Review documentation:**
   - `STARTUP_GUIDE.md` - Detailed troubleshooting
   - Backend `README.md` (if exists)
   - Frontend `README.md`

---

## System Requirements

- **Node.js:** 16.0.0 or higher
- **MongoDB:** 4.4 or higher
- **RAM:** 2GB minimum
- **Disk Space:** 1GB minimum
- **Windows:** 7 or higher (or Linux/macOS)

---

## Environment Setup Summary

✅ **Already Configured:**
- Backend: Port 5000, MongoDB connection, JWT secret
- Frontend: API endpoint (http://localhost:5000/api)
- CORS enabled for local development
- Database schema ready

✅ **To Do:**
- Install MongoDB (if not already installed)
- Run `start-system.bat` or start services manually
- Register first admin account
- Start using the application

---

**Last Updated:** 2026-06-10  
**System Version:** 1.0.0
