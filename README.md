# HERBIZ — Digital Growth Platform for Women Entrepreneurs

**Tagline:** *Empowering Women. Growing Businesses.*

HERBIZ is a complete full-stack web application built with **React + Vite + Bootstrap 5 + Recharts** on the frontend, **Django + Django REST Framework + SimpleJWT + Pillow** on the backend, and **MySQL** as the database.

---

## Features & Modules

| Module | Route | Capabilities |
|---|---|---|
| **Home Page** | `/` | Hero, live database snapshot, features, how it works, benefits, labelled sample testimonials, official links footer |
| **Authentication** | `/login`, `/register` | Email/username login, JWT access + refresh tokens, role selection (Entrepreneur / Customer), password validation, Entrepreneur profile creation |
| **Dashboard** | `/dashboard` | Role-aware analytics from live MySQL records (products, enquiries, views, connections), Recharts visualizations, inline enquiry replies, low-stock alerts, transparent sales tracking note |
| **Digital Marketplace** | `/marketplace`, `/marketplace/:id` | Search, category pills, sorting, entrepreneur CRUD with Pillow photo uploads, seller WhatsApp/Instagram links, direct buyer enquiry form |
| **Business Doctor** | `/business-doctor` | Transparent **Python rule-based recommendation engine** (not disguised AI) for Low Sales, Poor Marketing, High Production Costs, Unsold Stock, and Low Customer Engagement |
| **Profit Calculator** | `/profit-calculator` | Unit economics inputs (production, packaging, delivery, selling price, quantity), break-even & margin health advice, Recharts Bar + Pie charts |
| **Marketing Assistant** | `/marketing` | Generates product descriptions, Instagram captions, WhatsApp/SMS promos, hashtags, and campaign ideas with one-click copy (Python template engine; optional server-side AI key) |
| **Resource Hub** | `/resources` | Searchable learning guides, financial literacy, training, and official Indian government portals (Startup India, Udyam Registration, Skill India Digital, myScheme) |
| **HER Community** | `/community` | Discover entrepreneurs, search by business/city/category, send/accept/reject/remove connection requests |
| **Green Exchange** | `/green-exchange` | Circular reusable material marketplace (fabric, packaging, glass, organic), image uploads, show/accept/decline interest workflow |
| **Profile Management** | `/profile` | Edit personal & business profile details and upload business logo/photo |

---

## Project Structure

```text
HERBIZ/
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, Footer, HerbizLogo, ProtectedRoute
│   │   ├── hooks/          # useAuth (JWT AuthContext)
│   │   ├── pages/          # All 12 complete pages
│   │   ├── services/       # Axios instance + refresh interceptor
│   │   ├── App.jsx
│   │   ├── index.css       # Emerald (#145C46), Cream (#F8F5EC), Gold (#C89D3C) design system
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
├── backend/
│   ├── config/             # settings.py (MySQL), urls.py, wsgi.py, asgi.py
│   ├── accounts/           # Custom User, EntrepreneurProfile, JWT auth, seed_herbiz command
│   ├── marketplace/        # ProductCategory, Product, ProductEnquiry
│   ├── dashboard/          # Live DB analytics & public platform stats
│   ├── business_doctor/    # Python rule-based recommendation engine
│   ├── marketing/          # Marketing copy engine + Profit Calculator API
│   ├── resources/          # BusinessResource & official govt schemes
│   ├── community/          # ConnectionRequest workflow
│   ├── green_exchange/     # MaterialListing & MaterialInterest
│   ├── build.sh
│   ├── manage.py
│   └── requirements.txt
├── .env.example
├── .gitignore
├── render.yaml
└── README.md
```

---

## MySQL Database Setup (Required)

HERBIZ uses **MySQL** via Django ORM (`django.db.backends.mysql` + `PyMySQL`). It does **not** silently fall back to SQLite.

1. **Start MySQL**
   - If using **XAMPP**: open XAMPP Control Panel and click **Start** next to **MySQL** (default port `3306`, user `root`, blank password unless configured).
   - Or start your standalone **MySQL Server** service.

2. **Create the database** (in phpMyAdmin, MySQL Workbench, or CLI):
   ```sql
   CREATE DATABASE herbiz_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

3. **Configure environment variables**:
   Copy `.env.example` to `backend/.env` and update your MySQL credentials:
   ```env
   DB_NAME=herbiz_db
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_HOST=127.0.0.1
   DB_PORT=3306
   ```

---

## Running Locally

### 1. Backend (Django REST API)
```bash
cd HERBIZ/backend
python -m venv venv
venv\Scripts\activate          # Windows (macOS/Linux: source venv/bin/activate)
pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate
python manage.py seed_herbiz   # Populates demo accounts, 12 products, enquiries, resources, materials
python manage.py runserver
```
Backend runs at: `http://127.0.0.1:8000`
Health check: `http://127.0.0.1:8000/api/health/`
Django Admin: `http://127.0.0.1:8000/admin/`

### 2. Frontend (React + Vite)
```bash
cd HERBIZ/frontend
npm install
npm run dev
```
Frontend runs at: `http://localhost:5173` (proxies `/api` and `/media` to `http://127.0.0.1:8000`).

---

## Demo Accounts (created by `seed_herbiz`)

| Role | Email | Password | Business |
|---|---|---|---|
| Entrepreneur | `ananya@herbiz.demo` | `HerBiz@123` | Aarohi Botanicals (Jaipur) |
| Entrepreneur | `meera@herbiz.demo` | `HerBiz@123` | Loom & Leaf Studio (Coimbatore) |
| Entrepreneur | `kavya@herbiz.demo` | `HerBiz@123` | Hearth & Clay (Kochi) |
| Entrepreneur | `zoya@herbiz.demo` | `HerBiz@123` | Saffron Spoon Kitchen (Lucknow) |
| Customer | `priya@herbiz.demo` | `HerBiz@123` | Customer account |
| Administrator | `admin@herbiz.demo` | `Admin@123` | Platform Admin |

---

## REST API Overview

- **Auth**: `POST /api/auth/register/`, `POST /api/auth/login/`, `POST /api/auth/logout/`, `POST /api/auth/token/refresh/`, `GET/PATCH /api/auth/me/`, `GET /api/auth/profiles/`
- **Marketplace**: `GET /api/marketplace/categories/`, `CRUD /api/marketplace/products/`, `CRUD /api/marketplace/enquiries/`
- **Dashboard**: `GET /api/dashboard/platform-stats/`, `GET /api/dashboard/summary/`
- **Business Doctor**: `GET /api/business-doctor/challenges/`, `POST /api/business-doctor/diagnose/`
- **Marketing & Profit**: `POST /api/marketing/generate/`, `POST /api/marketing/calculate-profit/`
- **Resources**: `CRUD /api/resources/`
- **Community**: `GET /api/community/entrepreneurs/`, `GET/POST /api/community/connections/`, `POST /api/community/connections/<id>/respond/`, `DELETE /api/community/connections/<id>/`
- **Green Exchange**: `CRUD /api/green-exchange/materials/`, `CRUD /api/green-exchange/interests/`

---

## Deployment

- **Frontend (Vercel)**: Import `HERBIZ/frontend`, set environment variable `VITE_API_BASE_URL=https://<your-render-backend>.onrender.com/api`. SPA routing is handled by `vercel.json`.
- **Backend (Render)**: Deploy using `render.yaml` with `rootDir: backend`. Connect a managed MySQL database (e.g., Aiven, PlanetScale, Railway MySQL) and configure `DB_*`, `ALLOWED_HOSTS`, and `CORS_ALLOWED_ORIGINS`.

---

## External Configuration Notes

- **MySQL credentials**: Required in `backend/.env` — never committed to Git.
- **Optional AI integration**: `AI_PROVIDER`, `AI_API_KEY`, and `AI_MODEL` in `backend/.env` are reserved for optional server-side AI expansion; without them, Business Doctor and Marketing Assistant run transparently on built-in Python rule/template engines.
