# Admission Management CRM

A full-stack web-based Admission Management system built for the **Edumerge Junior Software Developer Assignment**.

Allows colleges to configure programs and quotas, manage applicants, allocate seats with real-time quota enforcement, track documents and fees, confirm admissions with auto-generated numbers, and monitor everything through a live dashboard — with full role-based access control.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router v6, Axios |
| Backend | Node.js, Express 5, MongoDB, Mongoose 9 |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Database | MongoDB Atlas |

---

## Project Structure

```
admission-crm/
├── backend/
│   ├── src/
│   │   ├── config/         # MongoDB connection
│   │   ├── controllers/    # Business logic
│   │   │   ├── ApplicantController.js
│   │   │   ├── AuthController.js
│   │   │   ├── CampusController.js
│   │   │   ├── DepartmentController.js
│   │   │   ├── InstitutionController.js
│   │   │   └── ProgramController.js
│   │   ├── middlewares/    # JWT auth + role guard
│   │   │   └── authMiddleware.js
│   │   ├── models/         # Mongoose schemas
│   │   │   ├── Applicant.js
│   │   │   ├── Campus.js
│   │   │   ├── Department.js
│   │   │   ├── Institution.js
│   │   │   ├── Program.js
│   │   │   └── User.js
│   │   └── routes/         # Express routers
│   ├── server.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/Sidebar.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── ToastContext.jsx
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── InstitutionPage.jsx
    │   │   ├── CampusPage.jsx
    │   │   ├── DepartmentPage.jsx
    │   │   ├── ProgramPage.jsx
    │   │   ├── ApplicantPage.jsx
    │   │   └── UsersPage.jsx
    │   └── services/api.js
    └── package.json
```

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- npm v9+
- MongoDB Atlas account (or local MongoDB)

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/admission-crm.git
cd admission-crm
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` in the `backend/` folder (copy from `.env.example`):

```bash
cp backend/.env.example backend/.env
```

Then fill in your values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

Start the backend:

```bash
npm run dev
```

Backend runs at: `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

### 4. Create the First Admin User

The first registration is open (no token needed). After the first Admin is created, all further user creation requires Admin login.

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin User","email":"admin@college.com","password":"admin123","role":"Admin"}'
```

After that, create other users from the **Users** page inside the app (Admin login required).

---

## Login Credentials (Demo)

| Role | Email | Password | Access |
|---|---|---|---|
| Admin | admin@college.com | admin123 | Everything |
| Admission Officer | officer@college.com | officer123 | Applicants + Dashboard |
| Management | mgmt@college.com | mgmt123 | Dashboard only |

---

## User Journeys

### Journey 1 — System Setup (Admin)
1. Login as Admin
2. **Institutions** → Add institution, optionally set institution-level seat cap and cap category (e.g. J&K)
3. **Campus** → Add campus, link to institution
4. **Departments** → Add department, link to campus
5. **Programs** → Add program with intake, quota split (KCET + COMEDK + Management must equal intake), and optional supernumerary seats
6. **Users** → Create Admission Officer and Management accounts

### Journey 2 — Government Admission (Admission Officer)
1. Login as Admission Officer
2. **Applicants** → Click **+ New Applicant**
3. Fill details, select quota KCET or COMEDK, enter allotment number
4. Select program — live seat availability card shows quota status
5. Save → **Allocate** → **Mark Paid** → **Confirm**
6. Admission number generated: `INST/2026/UG/CSE/KCET/0001`

### Journey 3 — Management Admission (Admission Officer)
1. Same as above but select quota **MANAGEMENT**
2. System checks Management quota before allocating

### Journey 4 — Supernumerary Admission (Admission Officer)
1. Create applicant, select program
2. Check **Supernumerary Seat** checkbox (NRI / Foreign National / Special Category)
3. Quota dropdown disables — supernumerary has its own separate counter
4. Allocate → Mark Paid → Confirm
5. Admission number uses SNQ suffix: `INST/2026/UG/CSE/SNQ/0001`

### Journey 5 — Monitoring (Management)
1. Login as Management
2. Dashboard shows stat cards + 3 tabs:
   - **Seat Matrix** — intake vs admitted per program with fill % bar, supernumerary column
   - **Pending Docs** — list of applicants with unverified documents
   - **Fee Pending** — list of allocated applicants with unpaid fees

---

## Full BRS Coverage

| BRS Section | Requirement | Status |
|---|---|---|
| §2.1 | Institution / Campus / Department / Program | 
| §2.1 | Academic Year, Course Type, Entry Type, Admission Mode | 
| §2.2 | Total intake with KCET / COMEDK / Management quotas | 
| §2.2 | Quota sum must equal intake | 
| §2.2 | Real-time seat counter per quota | 
| §2.2 | Block allocation if quota full | 
| §2.2 | Supernumerary seats (separate counter) | 
| §2.2 | Institution-level cap across programs | 
| §2.3 | Applicant form ≤15 fields | 11 fields |
| §2.3 | Category, Entry type, Quota, Marks | 
| §2.3 | Document status: Pending / Submitted / Verified | 
| §2.4 | Government flow with allotment number | 
| §2.4 | Seat availability visible before allocating | 
| §2.4 | Seat locked on allocation | 
| §2.5 | Admission number generated once, immutable | 
| §2.5 | Format: INST/2026/UG/CSE/KCET/0001 | 
| §2.6 | Fee status: Pending / Paid | 
| §2.6 | Confirmation only when fee = Paid | 
| §2.7 | Total intake vs admitted | 
| §2.7 | Quota-wise filled seats + remaining | 
| §2.7 | Pending documents list | 
| §2.7 | Fee pending list | 
| §3 | Admin / Admission Officer / Management roles | 

---

## Key System Rules Enforced

| Rule | How Enforced |
|---|---|
| Quota seats cannot exceed intake | Frontend validation + backend validation on program creation |
| No seat allocation if quota full | `filledSeats[quota] >= quotas[quota]` check in `allocateSeat` |
| Supernumerary seats separate counter | `filledSupernumerary >= supernumerarySeats` check, separate flow |
| Institution-level cap | Cross-program sum check traversing Institution → Campus → Department → Programs |
| Admission number generated only once | `if (applicant.admissionNumber) return 400` guard |
| Admission confirmed only if fee paid | `feeStatus !== "Paid"` guard in `confirmAdmission` |
| Admission number unique | `unique: true, sparse: true` MongoDB index |
| Admission number immutable | PATCH strips it from `req.body` via PROTECTED array |
| Register restricted after first Admin | `AuthController.register` checks if Admin exists before allowing open registration |

---

## API Reference

### Auth
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| POST | /api/auth/register | No (first Admin) / Admin JWT (after) | Create user |
| POST | /api/auth/login | No | Login, returns JWT |
| GET | /api/auth/me | Any | Get current user |
| GET | /api/auth/users | Admin | List all users |
| DELETE | /api/auth/users/:id | Admin | Delete user |

### Master Setup (Admin only)
| Method | Endpoint | Description |
|---|---|---|
| GET/POST | /api/institutions | List / Create (with optional cap) |
| GET/POST | /api/campus | List / Create |
| GET/POST | /api/departments | List / Create |
| GET/POST | /api/programs | List / Create (with supernumerary seats) |

### Applicants
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /api/applicants | Any | List with pagination + filters |
| POST | /api/applicants | Admin/Officer | Create applicant |
| PATCH | /api/applicants/:id | Admin/Officer | Update safe fields only |
| POST | /api/applicants/allocate | Admin/Officer | Allocate seat (regular or supernumerary) |
| POST | /api/applicants/fee | Admin/Officer | Update fee status |
| POST | /api/applicants/confirm | Admin/Officer | Confirm admission + generate number |
| GET | /api/applicants/seats/:programId | Any | Live seat availability |
| GET | /api/applicants/dashboard | Any | Full dashboard data |

### Pagination Query Params (GET /api/applicants)
```
?page=1&limit=20&search=name&quota=KCET&isAllocated=true&documentsStatus=Pending
```

---

## AI Disclosure

**AI Tool Used:** Copilot

**AI-Assisted Areas:**

* Used AI tools for initial project scaffolding and setting up the folder structure
* Assisted in drafting Mongoose schemas and defining relationships between entities
* Helped generate base Express routes and controller structure
* Provided guidance for implementing JWT authentication middleware
* Supported in structuring React components and basic styling setup
* Assisted in identifying and resolving ESLint warnings and common bugs
* Helped troubleshoot issues like route ordering, missing imports, and schema hooks
* Used for generating an initial version of the README documentation

**Manually Designed & Implemented:**

* Designed the overall system architecture and end-to-end data flow
* Implemented core business logic including quota validation, seat allocation, and admission confirmation
* Designed and enforced role-based access control (Admin, Admission Officer, Management)
* Integrated frontend and backend workflows for a complete admission lifecycle
* Reviewed, tested, and refined all AI-assisted code to ensure correctness and understanding
* Fully understand and can explain all parts of the system, including design decisions and edge cases




