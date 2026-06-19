# STARTUP & OPERATIONS QUICK REFERENCE

## ⚡ QUICK START COMMANDS

### Windows PowerShell - 3 Terminal Method (RECOMMENDED)

**Terminal 1: MongoDB**
```powershell
& 'C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe' --dbpath 'C:\data\db'

# Expected: "Waiting for connections on port 27017"
# Keep this window open
```

**Terminal 2: Backend**
```powershell
cd 'C:\Users\Dell\Desktop\Login page\Backend'
npm run dev

# Expected: "✅ Server running on port 5000"
# Keep this window open
```

**Terminal 3: Frontend**
```powershell
cd 'C:\Users\Dell\Desktop\Login page\Frontend'
npm run dev

# Expected: "Ready - started server on 0.0.0.0:3000"
# Keep this window open
```

**Terminal 4: Access Application**
```powershell
Start-Process http://localhost:3000
```

---

## 🔍 VERIFICATION STEPS

### Before Starting Application
```powershell
# 1. Verify MongoDB can connect
cd 'C:\Users\Dell\Desktop\Login page\Backend'
node verify-mongo.js

# Expected output:
# ✅ MongoDB Connection Successful!
# Collections: 3 loaded
```

### After Starting Services
```powershell
# 1. Test Backend API
curl http://localhost:5000/

# Expected: "Transportation Management System Backend Running"

# 2. Open browser
Start-Process http://localhost:3000

# Expected: Login page loads
```

---

## 📋 TROUBLESHOOTING

### Problem: "MongoDB Connection Error - ECONNREFUSED"

**Cause:** MongoDB not running

**Solution:**
```powershell
# Start MongoDB
& 'C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe' --dbpath 'C:\data\db'

# Verify it's running
netstat -ano | findstr :27017
```

---

### Problem: "Cannot POST /api/auth/login"

**Cause:** Backend not running

**Solution:**
```powershell
# Start Backend
cd Backend
npm run dev

# Verify it's running
curl http://localhost:5000/
```

---

### Problem: Frontend shows blank page or won't load

**Cause:** Frontend build issue or missing dependencies

**Solution:**
```powershell
# Reinstall dependencies
cd Frontend
rm -r node_modules
rm package-lock.json
npm install

# Clear Next.js cache
rm -r .next

# Restart frontend
npm run dev
```

---

### Problem: Port already in use (3000 or 5000)

**Find process using port:**
```powershell
# Find what's using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID)
taskkill /PID <PID> /F

# Or change port:
# Backend: Update Backend/.env PORT=5001
# Frontend: Next.js will auto-increment to 3001
```

---

## 🛑 STOPPING THE APPLICATION

**Graceful Shutdown:**

1. **Frontend** (Terminal 3): Press `Ctrl+C`
2. **Backend** (Terminal 2): Press `Ctrl+C`
3. **MongoDB** (Terminal 1): Press `Ctrl+C`

Wait for each to shutdown properly before closing terminal.

---

## 🔧 MAINTENANCE TASKS

### Daily Checks
- [ ] Verify all 3 terminals are running
- [ ] Check for error messages in logs
- [ ] Test login functionality
- [ ] Monitor browser console (F12) for errors

### Weekly Tasks
- [ ] Backup MongoDB database
- [ ] Review error logs
- [ ] Clear browser cache if needed
- [ ] Restart services to clear memory

### Before Production
- [ ] Update JWT_SECRET to new secure value
- [ ] Enable MongoDB authentication
- [ ] Configure production environment variables
- [ ] Update CORS settings for production domain
- [ ] Test all authentication flows
- [ ] Load test the application

---

## 📊 SYSTEM HEALTH MONITORING

### Check MongoDB Health
```powershell
cd Backend
node verify-mongo.js
```

### Check Backend Health
```powershell
curl http://localhost:5000/
# Expected: "Transportation Management System Backend Running"
```

### Check Frontend Build Status
```
Open: http://localhost:3000
Check browser console (F12) for any errors
```

---

## 🌐 PORTS IN USE

| Service | Port | URL | Status |
|---------|------|-----|--------|
| MongoDB | 27017 | localhost:27017 | Local only |
| Backend | 5000 | http://localhost:5000 | REST API |
| Frontend | 3000 | http://localhost:3000 | Web UI |

---

## 📁 KEY FILES LOCATION

```
C:\Users\Dell\Desktop\Login page\
├── Backend/
│   ├── .env (Connection strings & secrets)
│   ├── server.js (Entry point)
│   ├── verify-mongo.js (Test connectivity)
│   └── config/db.js (Database setup)
│
├── Frontend/
│   ├── .env.local (Dev API URL)
│   ├── src/services/api.js (Axios config)
│   └── middleware.ts (Route protection)
│
└── MongoDB Data:
    └── C:\data\db\ (Database files)
```

---

## 💾 ENVIRONMENT VARIABLES

### Backend - `Backend/.env`
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/loginDB
JWT_SECRET=<your-secret-key>
```

### Frontend - `Frontend/.env.local`
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Frontend - `Frontend/.env.production`
```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
```

---

## 🚀 DEPLOYMENT QUICK REFERENCE

### Local Development
```
1. Start MongoDB
2. Start Backend (npm run dev)
3. Start Frontend (npm run dev)
4. Open http://localhost:3000
```

### Production
```
1. Use MongoDB Atlas or managed service
2. Update Backend/.env with production MongoDB URI
3. Build Frontend: npm run build
4. Update production environment variables
5. Deploy Backend: pm2 start server.js
6. Deploy Frontend: npm run start
7. Setup reverse proxy (Nginx/Apache)
8. Configure SSL/TLS certificates
9. Setup monitoring and alerts
```

---

## 📞 SUPPORT REFERENCE

### Common Commands
```powershell
# View logs in real-time
# (Already displayed in terminal windows)

# Restart a service
Ctrl+C  # Stop the service
# Then rerun the start command

# Check port availability
netstat -ano | findstr :PORT

# Kill a hung process
taskkill /PID <PID> /F
```

### Debug Mode
```powershell
# Backend with verbose logging
NODE_DEBUG=* npm run dev

# Frontend with debug output
DEBUG=* npm run dev

# MongoDB with verbose logging
mongod.exe --dbpath C:\data\db --logpath C:\logs\mongodb.log --verbose
```

---

## ✅ STATUS INDICATORS

### MongoDB Running ✅
```
"Waiting for connections on port 27017"
mongod process active
Data directory: C:\data\db
```

### Backend Running ✅
```
"✅ MongoDB Connected successfully"
"✅ Server running on port 5000"
nodemon watching for changes
```

### Frontend Running ✅
```
"Ready - started server on 0.0.0.0:3000"
Next.js dev server active
Turbopack compilation complete
```

### All Systems OK ✅
```
Browser opens: http://localhost:3000
Login page displays
No console errors
API calls succeed
```

---

**Last Updated:** 2026-06-10  
**Verified:** All systems operational
