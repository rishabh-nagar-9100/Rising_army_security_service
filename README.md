# 🛡️ Rising Army Security - Management System

A comprehensive full-stack **Security Services Management System** built for Rising Army Security Services to manage employees, security sites, salary/payroll, and bulk data operations.

---

## 📸 Screenshots

### Login Page
![Login Page](screenshots/01_login.png)

### Dashboard
![Dashboard](screenshots/02_dashboard.png)

### Employee Management
![Employee Management](screenshots/03_employees.png)

### Site Management
![Site Management](screenshots/04_sites.png)

### Salary & Payroll Management
![Salary Management](screenshots/05_salary.png)

### Import / Export
![Import Export](screenshots/06_import_export.png)

---

## ✨ Features

- **🔐 Authentication & Authorization** — Secure JWT-based login with role-based access control (Admin/User)
- **📊 Dashboard** — Real-time overview of employees, active sites, pending payments, and recent activity
- **👥 Employee Management** — Full CRUD for security staff with employee IDs, contact info, site assignments, government documents (Aadhar, PAN), family details, and employment history
- **📍 Site Management** — Manage security deployment locations with contact persons, guard counts, and status tracking
- **💰 Salary & Payroll** — Comprehensive payroll management with basic salary, overtime, allowances, statutory deductions (PF, ESI, Tax), payment tracking, and salary slip generation
- **📥 Import / Export** — Bulk import employees and attendance data via Excel/CSV with template downloads
- **📈 Reports & Analytics** — Generate reports across employees, sites, and payroll data
- **🔔 Activity Logging** — Track all admin actions for audit purposes

---

## 🛠️ Tech Stack

| Layer      | Technology                                                                 |
|------------|----------------------------------------------------------------------------|
| **Frontend** | React 19, Vite 7, Tailwind CSS 3, React Router 7, Lucide React, Axios   |
| **Backend**  | Node.js, Express 4, Mongoose 9 (MongoDB ODM), JWT, bcrypt, Helmet, CORS |
| **Database** | MongoDB 8                                                                |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ 
- **MongoDB** v6+ (local or [MongoDB Atlas](https://cloud.mongodb.com))
- **npm** v9+

### 1. Clone the Repository

```bash
git clone https://github.com/rishabh-nagar-9100/Rising_army_security_service.git
cd Rising_army_security_service
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
PORT=3001
MONGODB_URI=mongodb://127.0.0.1:27017/rising_army_security
JWT_SECRET=your-super-secret-jwt-key-here
NODE_ENV=development
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend/` directory:

```env
VITE_API_URL=http://localhost:3001/api
```

### 4. Initialize Database with Sample Data

```bash
cd backend
npm run init-db
```

This creates:
- **Admin account** — `username: admin` / `password: admin123`
- **4 security sites** across Mumbai, Pune, Bangalore, and Delhi
- **8 employees** with auto-generated employee IDs
- **8 salary records** for the current month

### 5. Run the Application

**Terminal 1 — Start MongoDB** (if running locally):
```bash
mongod --dbpath ./data/db
```

**Terminal 2 — Start Backend:**
```bash
cd backend
npm run dev
```

**Terminal 3 — Start Frontend:**
```bash
cd frontend
npm run dev
```

The app will be running at:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001
- **Health Check:** http://localhost:3001/api/health

---

## 📁 Project Structure

```
Rising_army_security_service/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/       # Auth, rate limiting, validation
│   │   ├── models/          # Mongoose schemas (Admin, Employee, Site, Salary, Log)
│   │   ├── routes/          # API route definitions
│   │   └── utils/           # Database init, logger
│   ├── index.js             # Express server entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components (Navbar, Sidebar, etc.)
│   │   ├── context/         # React Context (AuthContext)
│   │   ├── pages/           # Page components (Dashboard, Employees, Sites, etc.)
│   │   ├── services/        # API service layer (Axios)
│   │   ├── hooks/           # Custom React hooks
│   │   ├── constants/       # App constants
│   │   └── utils/           # Utility functions
│   ├── index.html
│   ├── package.json
│   └── .env.example
├── screenshots/             # UI screenshots
├── .gitignore
└── README.md
```

---

## 🔌 API Endpoints

| Method | Endpoint                 | Description              | Auth Required |
|--------|--------------------------|--------------------------|---------------|
| POST   | `/api/auth/login`        | Admin login              | No            |
| POST   | `/api/auth/register`     | Register new admin       | Admin         |
| GET    | `/api/auth/profile`      | Get current profile      | Yes           |
| GET    | `/api/dashboard/stats`   | Dashboard statistics     | Yes           |
| GET    | `/api/employees`         | List all employees       | Yes           |
| POST   | `/api/employees`         | Create employee          | Yes           |
| PUT    | `/api/employees/:id`     | Update employee          | Yes           |
| DELETE | `/api/employees/:id`     | Delete employee          | Admin         |
| GET    | `/api/sites`             | List all sites           | Yes           |
| POST   | `/api/sites`             | Create site              | Yes           |
| PUT    | `/api/sites/:id`         | Update site              | Yes           |
| DELETE | `/api/sites/:id`         | Delete site              | Admin         |
| GET    | `/api/salary`            | List salary records      | Yes           |
| POST   | `/api/salary`            | Create salary record     | Admin         |
| PUT    | `/api/salary/:id`        | Update salary record     | Admin         |
| DELETE | `/api/salary/:id`        | Delete salary record     | Admin         |
| POST   | `/api/import/employees`  | Bulk import employees    | Admin         |
| POST   | `/api/import/attendance` | Bulk import attendance   | Admin         |
| GET    | `/api/health`            | Health check             | No            |

---

## 🔒 Security Features

- **JWT Authentication** with token-based session management
- **Password Hashing** using bcrypt with salt rounds
- **Rate Limiting** on authentication and API endpoints
- **Helmet.js** for HTTP header security
- **CORS** configured for allowed origins
- **Input Validation** via express-validator
- **Role-Based Access Control** (Admin vs User)

---

## 📜 Available Scripts

### Backend
| Script          | Command             | Description                     |
|-----------------|---------------------|---------------------------------|
| `npm start`     | `node index.js`     | Start production server         |
| `npm run dev`   | `nodemon index.js`  | Start dev server with hot reload|
| `npm run init-db` | `node src/utils/initDatabase.js` | Seed database with sample data |

### Frontend
| Script            | Command          | Description                |
|-------------------|------------------|----------------------------|
| `npm run dev`     | `vite`           | Start dev server           |
| `npm run build`   | `vite build`     | Production build           |
| `npm run preview` | `vite preview`   | Preview production build   |
| `npm run lint`    | `eslint .`       | Lint source code           |

---

## 📄 License

ISC

---

## 👤 Author

**Rising Army Security Services**

---

> Built with ❤️ for security workforce management
