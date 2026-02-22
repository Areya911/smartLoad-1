# 🚛 SmartLoad — Enterprise Load Safety System

A full-stack fleet management platform that **strictly prevents truck overloading**. Zero-tolerance policy enforced at both frontend and backend.

---

## 🏗️ Architecture

```
smartload-app/
├── frontend/
│   └── SmartLoad.jsx         # Full React SPA (all 3 dashboards)
└── backend/
    ├── server.js              # Express entry point
    ├── .env.example           # Environment config template
    ├── package.json
    ├── models/
    │   ├── User.js            # User schema (Admin/Shipper/Driver)
    │   ├── Truck.js           # Truck schema + overload pre-save hook
    │   ├── Shipment.js        # Shipment schema
    │   └── Violation.js       # Overload violation log
    ├── routes/
    │   ├── auth.js            # Login, register, /me
    │   ├── trucks.js          # Truck CRUD + load management
    │   ├── shipments.js       # Booking with server-side validation
    │   └── users.js           # User management
    ├── middleware/
    │   ├── auth.js            # JWT protect + role authorize
    │   └── errorHandler.js    # Centralized error handling
    └── scripts/
        └── seed.js            # Database seeder
```

---

## 🚀 Quick Start

### Backend

```bash
cd backend
cp .env.example .env       # Configure your env vars
npm install
node scripts/seed.js       # Seed demo data
npm run dev                # Start on port 5000
```

### Frontend (React)

```bash
# Use SmartLoad.jsx as a React component in your project
# Or integrate into Create React App / Vite

npm create vite@latest smartload-frontend -- --template react
cd smartload-frontend
# Copy SmartLoad.jsx → src/App.jsx
npm install
npm run dev
```

---

## 🔐 Demo Credentials

| Role   | Email                    | Password  |
|--------|--------------------------|-----------|
| Admin  | admin@smartload.com      | admin123  |
| Shipper| shipper@smartload.com    | ship123   |
| Driver | driver@smartload.com     | drive123  |

---

## ⚡ Overload Prevention Logic

### Frontend (SmartLoad.jsx)
```javascript
// Booking form real-time validation
if (cargoWeight > truck.maxCapacity) {
  showRedAlert("Overloading not permitted. Please reduce cargo weight.");
  disableSubmitButton();
  // Booking confirmation is never triggered
}
```

### Backend (routes/shipments.js)
```javascript
// Server-side — cannot be bypassed by frontend manipulation
if (cargoWeight > truck.maxCapacity) {
  await Violation.create({ ...violationData }); // Log it
  return res.status(422).json({
    success: false,
    overloadBlocked: true,
    code: 'OVERLOAD_BLOCKED',
    message: 'Overloading not permitted...'
  });
  // Shipment is NEVER created
}
```

### Model Level (models/Truck.js)
```javascript
// Mongoose pre-save hook — last line of defense
truckSchema.pre('save', function(next) {
  if (this.currentLoad > this.maxCapacity) {
    const err = new Error('OVERLOAD BLOCKED: ...');
    err.name = 'OverloadError';
    return next(err); // Save is aborted
  }
  next();
});
```

**Three layers of enforcement. No overloading can ever slip through.**

---

## 📊 Safety Status Logic

| Load %       | Status      | Color  | Action          |
|--------------|-------------|--------|-----------------|
| > 100%       | OVERLOAD    | 🔴 Red | BLOCKED always  |
| 90% – 100%  | NEAR LIMIT  | 🟠 Orange | Warn + allow  |
| < 90%        | SAFE        | 🟢 Green | Normal          |

---

## 🛡️ API Reference

### Auth
- `POST /api/auth/login` — Login with email/password → JWT
- `POST /api/auth/register` — Register new user
- `GET /api/auth/me` — Get current user

### Trucks (🔒 Admin)
- `GET /api/trucks` — List all trucks
- `POST /api/trucks` — Add truck
- `PUT /api/trucks/:id` — Update (overload blocked server-side)
- `DELETE /api/trucks/:id` — Remove truck
- `GET /api/trucks/:id/violations` — Truck violation log

### Shipments
- `GET /api/shipments` — List (filtered by role)
- `POST /api/shipments` — Book shipment **(overload blocked with 422)**
- `PUT /api/shipments/:id/status` — Update status

### Users (🔒 Admin)
- `GET /api/users?role=shipper` — List users by role
- `PATCH /api/users/:id/status` — Activate/deactivate
- `PUT /api/users/me` — Update own profile

---

## 🎨 Design System

| Token          | Value     |
|----------------|-----------|
| Navy           | #1E3A8A   |
| Accent Green   | #10B981   |
| Warning Orange | #F59E0B   |
| Danger Red     | #EF4444   |
| Font           | DM Sans + Space Mono |

---

## 📦 Tech Stack

| Layer      | Technology              |
|------------|-------------------------|
| Frontend   | React 18, CSS3          |
| Backend    | Node.js, Express 4      |
| Database   | MongoDB + Mongoose      |
| Auth       | JWT (7-day expiry)      |
| Security   | Helmet, bcryptjs, CORS  |
