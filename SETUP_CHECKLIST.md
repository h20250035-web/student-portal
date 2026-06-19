# Setup & Deployment Checklist

## Pre-Deployment Verification

### System Requirements
- [ ] Node.js 16+ installed: `node --version`
- [ ] npm 8+ installed: `npm --version`
- [ ] MongoDB 4.4+ installed: `mongod --version`
- [ ] 2GB RAM available
- [ ] 1GB disk space available
- [ ] Ports 27017, 5000, 3000 available

### MongoDB Setup
- [ ] MongoDB installed from: https://www.mongodb.com/try/download/community
- [ ] MongoDB service installed as Windows Service
- [ ] MongoDB started: `net start MongoDB` or `mongod`
- [ ] MongoDB accessible: Test with `telnet localhost 27017`
- [ ] Database credentials verified:
  - [ ] Username: `admin`
  - [ ] Password: `Admin@123`
  - [ ] AuthSource: `admin`
  - [ ] Database: `loginDB`

### Backend Configuration
- [ ] Backend dependencies installed: `cd Backend && npm install`
- [ ] `.env` file exists: `Backend/.env`
- [ ] `.env` has correct values:
  ```
  PORT=5000
  MONGO_URI=mongodb://admin:Admin%40123@localhost:27017/loginDB?authSource=admin
  JWT_SECRET=<secret-key>
  ```
- [ ] Verified no syntax errors: `node verify-mongo.js`

### Frontend Configuration
- [ ] Frontend dependencies installed: `cd Frontend && npm install`
- [ ] `.env.local` file exists: `Frontend/.env.local`
- [ ] `.env.local` has correct value:
  ```
  NEXT_PUBLIC_API_URL=http://localhost:5000/api
  ```
- [ ] `.env.production` exists for deployment reference

### Startup Verification

#### Option A: Automated Startup
- [ ] `start-system.bat` exists
- [ ] `check-mongodb.ps1` exists
- [ ] PowerShell execution policy allows scripts:
  ```powershell
  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
  ```
- [ ] Run: `start-system.bat`

#### Option B: Manual Startup
- [ ] **Terminal 1:** MongoDB
  ```bash
  mongod
  # Or: net start MongoDB
  ```
  - [ ] Verify: "Waiting for connections on port 27017"

- [ ] **Terminal 2:** Backend
  ```bash
  cd Backend
  npm run dev
  ```
  - [ ] Verify: `✅ MongoDB Connected successfully`
  - [ ] Verify: `✅ Server running on port 5000`

- [ ] **Terminal 3:** Frontend
  ```bash
  cd Frontend
  npm run dev
  ```
  - [ ] Verify: "ready - started server on 0.0.0.0:3000"

### Application Verification

#### MongoDB
- [ ] Run: `cd Backend && node verify-mongo.js`
- [ ] Expected output: `✅ MongoDB Connection Successful!`

#### Backend API
- [ ] Test: `curl http://localhost:5000/`
- [ ] Expected: "Transportation Management System Backend Running"
- [ ] Test: `curl http://localhost:5000/api/auth/login` (POST)
- [ ] Expected: Error response (normal, no auth)

#### Frontend
- [ ] Open: http://localhost:3000
- [ ] Expected: Redirect to login page
- [ ] Check browser console (F12) for no errors

#### End-to-End
- [ ] Navigate to: http://localhost:3000/register
- [ ] Fill registration form
- [ ] Submit registration
- [ ] Verify redirect to dashboard
- [ ] Verify user logged in
- [ ] Test logout

## Production Deployment Checklist

### Database
- [ ] Production MongoDB instance setup (MongoDB Atlas or self-hosted)
- [ ] Database backups configured
- [ ] Monitoring enabled
- [ ] Authentication enabled
- [ ] Network security configured (whitelist IPs)

### Backend Deployment
- [ ] Environment variables set:
  ```
  NODE_ENV=production
  PORT=5000
  MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/loginDB
  JWT_SECRET=<generate-new-secure-secret>
  ```
- [ ] Security hardening:
  ```javascript
  // In server.js
  app.use(cors({ origin: "https://yourdomain.com" }));
  ```
- [ ] Rate limiting reviewed and adjusted
- [ ] Error handling tested
- [ ] Logging configured (Winston/Morgan)
- [ ] HTTPS/SSL certificate configured
- [ ] Reverse proxy setup (Nginx/Apache)
- [ ] PM2 process manager installed: `npm install -g pm2`
- [ ] Process manager configured: `pm2 ecosystem.config.js`
- [ ] Health checks configured

### Frontend Deployment
- [ ] Build tested locally: `npm run build`
- [ ] Environment variables updated:
  ```
  NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
  ```
- [ ] `.env.production` configured
- [ ] Static files optimized
- [ ] CDN configured (optional)
- [ ] Domain configured
- [ ] HTTPS enabled
- [ ] Caching headers configured
- [ ] Analytics configured (optional)

### Security
- [ ] Helmet security headers enabled
- [ ] CORS properly configured
- [ ] Rate limiting configured
- [ ] Input validation in place
- [ ] SQL injection prevention verified
- [ ] XSS prevention verified
- [ ] CSRF protection configured (if needed)
- [ ] Password hashing verified (bcryptjs)
- [ ] Secrets not committed to git
- [ ] `.env` file in `.gitignore`

### Monitoring & Logging
- [ ] Application logging configured
- [ ] Error tracking setup (Sentry/New Relic)
- [ ] Performance monitoring setup
- [ ] Uptime monitoring setup
- [ ] Alert notifications configured
- [ ] Log rotation configured
- [ ] Database query logging enabled

### Testing
- [ ] Authentication flows tested
- [ ] Authorization rules verified
- [ ] API endpoints tested
- [ ] Database operations tested
- [ ] Error scenarios tested
- [ ] Load testing completed
- [ ] Security testing completed
- [ ] Cross-browser testing completed

### Backup & Recovery
- [ ] Database backups automated
- [ ] Backup retention policy set
- [ ] Backup recovery tested
- [ ] Disaster recovery plan documented
- [ ] Rollback procedure tested

## Troubleshooting

### Issue: MongoDB Connection Fails
```
□ MongoDB is installed: mongod --version
□ MongoDB is running: net start MongoDB
□ Port 27017 is accessible
□ Credentials are correct in .env
□ Try: cd Backend && node verify-mongo.js
```

### Issue: Backend Doesn't Start
```
□ MongoDB is connected first
□ No syntax errors: npm run dev
□ Check full error message in terminal
□ Delete node_modules and reinstall: npm install
□ Check port 5000 is available
```

### Issue: Frontend Stuck Loading
```
□ Backend is running on port 5000
□ .env.local has correct API_URL
□ No browser console errors (F12)
□ Delete .next folder: rm -r Frontend/.next
□ Restart frontend: npm run dev
□ Clear browser cache: Ctrl+Shift+Delete
```

### Issue: API Calls Fail
```
□ Check backend logs for error
□ Verify authorization header in browser DevTools (F12 → Network)
□ Verify JWT token is valid
□ Check CORS is enabled
□ Verify API endpoint path is correct
```

## Support Documentation

- [ ] STARTUP_GUIDE.md - Detailed startup instructions
- [ ] README_QUICKSTART.md - Quick start guide
- [ ] DIAGNOSIS_AND_FIXES.md - Technical analysis
- [ ] This checklist

## Final Checklist Before Go-Live

- [ ] All checklist items checked
- [ ] No errors in console logs
- [ ] Performance is acceptable (< 2s load time)
- [ ] Security scan completed
- [ ] Backup restoration tested
- [ ] All stakeholders trained
- [ ] Support team briefed
- [ ] Documentation reviewed
- [ ] Monitoring active
- [ ] Ready for launch ✅

---

**Checklist completed date:** _______________  
**Verified by:** _______________  
**Sign-off:** _______________  
