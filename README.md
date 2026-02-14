# Restaurant App

Internal restaurant management MVP: stock control and purchase requests.

## Features

- **Products** with stock tracking
- **Stock movements** (IN / OUT) with atomic updates
- **Purchase requests** created by employees, approved/rejected by admins
- **JWT authentication** with role-based access (ADMIN / EMPLOYEE)

## Tech Stack

- **Backend:** NestJS + TypeORM + PostgreSQL
- **Frontend:** React + Vite + TypeScript

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL running locally

### 1. Database

```bash
createdb restaurant_db
```

### 2. Backend

```bash
cd backend
cp .env.example .env    # edit if your DB credentials differ
npm install
npm run seed            # creates default admin user
npm run start:dev       # http://localhost:3000
```

Default admin credentials (created by seed):
- **Email:** admin@restaurant.com
- **Password:** admin123

### 3. Frontend

```bash
cd frontend
npm install
npm run dev             # http://localhost:5173
```

## API Endpoints

| Method | URL | Auth | Role |
|--------|-----|------|------|
| POST | /auth/register | Public | — |
| POST | /auth/login | Public | — |
| GET | /auth/me | JWT | Any |
| GET | /products | JWT | Any |
| POST | /products | JWT | Admin |
| GET | /products/:id | JWT | Any |
| GET | /stock-movements | JWT | Any |
| POST | /stock-movements | JWT | Admin |
| GET | /stock-movements/product/:id | JWT | Any |
| GET | /purchase-requests | JWT | Any |
| POST | /purchase-requests | JWT | Any |
| PATCH | /purchase-requests/:id/status | JWT | Admin |
| GET | /users | JWT | Admin |
| POST | /users | JWT | Admin |
| GET | /users/:id | JWT | Admin |
