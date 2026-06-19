# Application Startup Guide

## Prerequisites

### 1. MongoDB Installation
MongoDB must be installed and running before starting the application.

#### Windows Installation:
- Download MongoDB from: https://www.mongodb.com/try/download/community
- Install with default settings
- MongoDB will start as a Windows Service automatically

#### Verify MongoDB is Running:
```bash
# In PowerShell or Command Prompt
telnet localhost 27017
```
If connection succeeds, MongoDB is running. Press Ctrl+C to exit.

### 2. Node.js Installation
Node.js 16+ is required. Download from: https://nodejs.org/

### 3. Environment Files

#### Backend `.Backend/.env` (Already configured)
```
PORT=5000
MONGO_URI=mongodb://admin:Admin%40123@localhost:27017/loginDB?authSource=admin
JWT_SECRET=f7244fb84306b0068ecb2db5c48fad1b80bab8497b4ca160540e30a6cbb39884db5b08faa2da38e80d1d1f6456b8e548d7153669d4e20db3d9e04482854ff62e
```

#### Frontend `.Frontend/.env.local` (Already configured)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## Startup Instructions

### Option 1: Automated Startup (Windows)
Run the startup batch file:
```bash
start-system.bat
```

This will:
1. Check if MongoDB is running
2. Start Backend (port 5000)
3. Start Frontend (port 3000)

### Option 2: Manual Startup

#### Terminal 1 - Start MongoDB
```bash
mongod
```

#### Terminal 2 - Start Backend
```bash
cd Backend
npm install  # First time only
npm run dev
```

#### Terminal 3 - Start Frontend
```bash
cd Frontend
npm install  # First time only
npm run dev
```

---

## Verification Checklist

✅ **MongoDB**
- Running on port 27017
- Check: `telnet localhost 27017`

✅ **Backend**
- Logs show: `✅ MongoDB Connected successfully`
- Logs show: `✅ Server running on port 5000`
- Test: `curl http://localhost:5000/`

✅ **Frontend**
- Running on port 3000
- Open: http://localhost:3000
- Should redirect to login page

✅ **End-to-End**
- Login page loads: http://localhost:3000/login
- Backend responds: http://localhost:5000/api/auth/login
- Can submit login form (test credentials required)

---

## Troubleshooting

### Backend won't start - MongoDB Connection Error

**Problem:** `❌ MongoDB Connection Error`

**Solutions:**
1. **Start MongoDB service:**
   - Windows: `services.msc` → Find "MongoDB" → Click Start
   - Or run: `mongod` in a terminal

2. **Verify connection string in `Backend/.env`:**
   ```
   MONGO_URI=mongodb://admin:Admin%40123@localhost:27017/loginDB?authSource=admin
   ```

3. **Check MongoDB credentials:**
   - Username: `admin`
   - Password: `Admin@123`
   - Database: `loginDB`
   - AuthSource: `admin`

4. **Reset MongoDB (if needed):**
   ```bash
   mongod --remove-removed  # Remove service
   mongod --install         # Reinstall service
   net start MongoDB        # Start service
   ```

### Frontend stuck loading - Backend not accessible

**Problem:** Frontend keeps loading at http://localhost:3000

**Solutions:**
1. **Verify backend is running:**
   ```bash
   curl http://localhost:5000/
   ```

2. **Check `.env.local` exists:**
   ```
   Frontend/.env.local contains: NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

3. **Clear Next.js cache:**
   - Delete `Frontend/.next` folder
   - Restart: `npm run dev`

4. **Check CORS is enabled:**
   - Backend has: `app.use(cors())`

### Login fails with API errors

**Problem:** Can't login, API returns 5xx error

**Solutions:**
1. **MongoDB is not connected:**
   - Check Backend logs for MongoDB connection error
   - Verify MongoDB is running

2. **Invalid credentials:**
   - Default test admin account needed
   - Check Backend database has users

3. **JWT_SECRET missing:**
   - Verify `Backend/.env` has `JWT_SECRET` set

---

## Database Access

To directly access MongoDB:

```bash
# Use MongoDB Compass (GUI)
# Connection: mongodb://admin:Admin%40123@localhost:27017

# Or use MongoDB Shell (CLI)
mongosh "mongodb://admin:Admin%40123@localhost:27017/loginDB"
```

---

## Default Test Credentials

Once an admin is created via the registration page:
- Email: (registered email)
- Password: (registered password)

No default admin exists - create one by registering.

---

## Ports

- Backend API: `http://localhost:5000`
- Frontend UI: `http://localhost:3000`
- MongoDB: `localhost:27017`

---

## Next Steps

1. ✅ Ensure MongoDB is running
2. ✅ Start Backend - verify "MongoDB Connected" message
3. ✅ Start Frontend - verify loads on port 3000
4. ✅ Create test admin account via register page
5. ✅ Login with admin credentials
6. ✅ Access admin dashboard
