# Initial Setup Guide - Inventory App

This guide will help you set up and run the Inventory Management App on a new laptop.

## Project Structure

```
MAD/
├── backend/              # Node.js/Express API server
└── InventoryApp/         # React Native mobile app (Android/iOS)
```

---

## Prerequisites

Before starting, ensure you have installed:

### Global Requirements
- **Node.js** (v22.11.0 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js) or **Yarn**
- **Git**

### Backend Requirements
- **MongoDB** (v4.0+) - Either:
  - Local MongoDB instance
  - MongoDB Atlas Cloud (free tier available at https://www.mongodb.com/cloud/atlas)

### Mobile App Requirements (Choose one)

#### For Android Development:
- **Android Studio** with Android SDK
- **JDK 11+**
- **Android SDK API Level 24+**

#### For iOS Development (macOS only):
- **Xcode** (v14+)
- **CocoaPods** - Install via: `sudo gem install cocoapods`

---

## Step 1: Backend Setup

### 1.1 Navigate to backend directory
```bash
cd backend
```

### 1.2 Install dependencies
```bash
npm install
```

### 1.3 Create environment configuration
Create a `.env` file in the `backend` folder with the following content:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/inventory-app
# For MongoDB Atlas, use: mongodb+srv://username:password@cluster.mongodb.net/inventory-app

# JWT Secret Key (change this to a secure random string in production)
JWT_SECRET=your_super_secret_key_here_change_in_production

# Server Port
PORT=5000

# Environment
NODE_ENV=development
```

**Important**: If using MongoDB Atlas:
1. Create a free account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Create a database user and get the connection string
4. Update `MONGODB_URI` in `.env` with your Atlas connection string

### 1.4 Seed sample data (optional)
To populate the database with sample users and products:
```bash
npm run seed
```

This creates:
- **Admin User**: admin@inventory.com / Admin@123
- **Manager User**: manager@inventory.com / Manager@123
- **Staff Users**: staff1@inventory.com / Staff@123 (and staff2)
- Sample suppliers, products, and sales data

### 1.5 Start the backend server
```bash
npm run dev
```

The server will run on `http://localhost:5000`

You should see: `MongoDB connected successfully` in the console.

---

## Step 2: Mobile App Setup

### 2.1 Navigate to app directory
```bash
cd InventoryApp
```

### 2.2 Install dependencies
```bash
npm install
```

### 2.3 Install native dependencies (first time only)

#### For Android:
Android dependencies are handled automatically by React Native. No additional steps needed.

#### For iOS:
Install CocoaPods dependencies:
```bash
cd ios
pod install
cd ..
```

### 2.4 Start Metro Dev Server
Open a new terminal and run:
```bash
npm start -- --port 8081
```

The Metro dev server will start on port 8081.

---

## Step 3: Run the App

### Option A: Android Device (USB or Emulator)

#### Prerequisites:
1. Connect an Android device via USB **OR** open Android Emulator from Android Studio
2. Enable USB Debugging on device (if using physical device):
   - Settings → Developer Options → Enable USB Debugging
3. Run `adb devices` to verify connection

#### Run the app:
```bash
npm run android
```

The app will build and launch on your device/emulator.

### Option B: iOS Device (macOS only)

#### Prerequisites:
1. Connect an iOS device or open iOS Simulator

#### Run the app:
```bash
npm run ios
```

The app will build and launch on your device/simulator.

---

## Network Configuration

### For Local Development:

The app is configured to connect to the backend at `http://localhost:5000/api`

#### If running on physical device/emulator:
You may need to modify the API base URL in `app.json`:

**For Android Emulator:**
```json
{
  "extra": {
    "API_BASE_URL": "http://10.0.2.2:5000/api"
  }
}
```

**For physical device on same network:**
```json
{
  "extra": {
    "API_BASE_URL": "http://<YOUR_LAPTOP_IP>:5000/api"
  }
}
```

Get your laptop IP address:
- **Windows**: Run `ipconfig` (look for IPv4 Address)
- **macOS/Linux**: Run `ifconfig` (look for inet)

---

## Full Startup Sequence (Recommended)

Open 3 terminals:

### Terminal 1: Backend Server
```bash
cd backend
npm run dev
```

### Terminal 2: Metro Dev Server
```bash
cd InventoryApp
npm start -- --port 8081
```

### Terminal 3: Build & Run App
```bash
cd InventoryApp
npm run android
# OR
npm run ios
```

---

## Testing Credentials

After seeding the database, you can login with:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@inventory.com | Admin@123 |
| Manager | manager@inventory.com | Manager@123 |
| Staff | staff1@inventory.com | Staff@123 |

---

## Troubleshooting

### Backend Issues:

**MongoDB connection failed**
- Ensure MongoDB is running (check with `mongo` command)
- Verify `MONGODB_URI` in `.env` is correct
- Check MongoDB is listening on port 27017

**Port 5000 already in use**
- Change `PORT` in `.env` to another port (e.g., 5001)
- Update `API_BASE_URL` in `app.json` accordingly

### Mobile App Issues:

**Metro dev server fails to start**
```bash
# Clear cache and restart
npm start -- --port 8081 --reset-cache
```

**Android build fails**
```bash
# Clean build
cd InventoryApp/android
./gradlew clean
cd ../..
npm run android
```

**iOS pod install fails (macOS)**
```bash
cd InventoryApp/ios
rm -rf Pods Podfile.lock
pod install
cd ../..
npm run ios
```

**App can't reach backend**
- Verify backend server is running on port 5000
- Check `API_BASE_URL` in `app.json`
- Ensure device/emulator can reach your laptop's network

### Node version issue
If you get version mismatch errors:
```bash
node --version  # Should be >= 22.11.0
npm install -g npm@latest  # Update npm if needed
```

---

## Environment Variables Summary

### Backend (.env file):
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT authentication secret
- `PORT` - Backend server port (default: 5000)
- `NODE_ENV` - Environment mode (development/production)

### Mobile App (app.json):
- `API_BASE_URL` - Backend API endpoint (default: http://localhost:5000/api)

---

## Quick Reference Commands

```bash
# Backend
cd backend
npm install          # Install dependencies
npm run dev          # Start with auto-reload (dev)
npm run start        # Start production mode
npm run seed         # Seed sample data
npm run test         # Run tests

# Mobile App
cd InventoryApp
npm install          # Install dependencies
npm start            # Start Metro dev server
npm run android      # Run on Android device/emulator
npm run ios          # Run on iOS device/simulator
npm run lint         # Run linter
npm run test         # Run tests
```

---

## Support Resources

- React Native Docs: https://reactnative.dev/docs/getting-started
- Node.js Docs: https://nodejs.org/en/docs/
- MongoDB Docs: https://docs.mongodb.com/
- Express.js Docs: https://expressjs.com/
- Mongoose Docs: https://mongoosejs.com/

---

## Additional Notes

- Always keep the backend server running while developing the mobile app
- The Metro dev server should run continuously while working on the app
- For production deployment, additional configuration will be needed
- Seed data includes test accounts for different user roles

Good luck! 🚀
