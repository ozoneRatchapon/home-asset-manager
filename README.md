# 🏠 Home Asset Manager

A full-stack web application for tracking and managing personal assets (electronics, furniture, appliances, etc.) in your home. Keep track of purchase prices, warranties, maintenance history, and more.

## ✨ Features

- **Authentication** — Register/login with JWT-based auth (Argon2 password hashing)
- **Dashboard** — Overview with total assets, total value, status breakdown, pie chart by category, and recent additions
- **Asset Management** — Full CRUD for assets with details like brand, model, serial number, price, purchase date, warranty expiry, status, and location
- **Categories** — Organize assets into custom categories with icons and colors
- **Maintenance Logs** — Track maintenance/repair history per asset with costs and next-scheduled dates
- **Statistics** — Dashboard stats with category breakdown and status counts

## 🛠️ Tech Stack

| Layer      | Technology                                                       |
|------------|------------------------------------------------------------------|
| Frontend   | React 19, TypeScript, Vite, Tailwind CSS v4, TanStack Query     |
| State      | Zustand                                                          |
| Charts     | Recharts                                                         |
| Icons      | Lucide React                                                     |
| Backend    | Rust, Axum 0.8, SQLx (async SQLite), Tokio                       |
| Auth       | Argon2 (password hashing), JSON Web Tokens                       |
| Database   | SQLite (embedded, no external server needed)                     |
| DevOps     | Fly.io ready (Dockerfile + fly.toml included)                    |

## 📁 Project Structure

```
home-asset-manager/
├── backend/               # Rust/Axum API server
│   ├── migrations/        # SQLx database migrations
│   ├── src/
│   │   ├── models/        # Data models (user, asset, category, maintenance)
│   │   ├── routes/        # API route handlers
│   │   ├── utils/         # Auth utilities (hashing, JWT)
│   │   ├── config.rs      # Environment configuration
│   │   ├── errors.rs      # Custom error types
│   │   └── main.rs        # Entry point
│   ├── Cargo.toml
│   ├── Dockerfile
│   └── fly.toml
├── frontend/              # React/TypeScript SPA
│   ├── src/
│   │   ├── api/           # Axios API client & endpoint functions
│   │   ├── components/    # Reusable UI components & layout
│   │   ├── pages/         # Page components (auth, dashboard, assets, categories)
│   │   ├── stores/        # Zustand state stores
│   │   ├── types/         # TypeScript type definitions
│   │   └── App.tsx        # Router & app root
│   ├── package.json
│   └── vite.config.ts
├── docker-compose.yml     # PostgreSQL database
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- [Rust](https://rustup.rs/) (latest stable)
- [Node.js](https://nodejs.org/) v20+

### 1. Start the Backend

```bash
cd backend
cp ../.env.example .env     # Create your .env file
cargo run
```

The server runs on `http://localhost:3000` by default. SQLite database (`data.db`) is created automatically in the backend directory. Migrations are applied automatically on startup.

> **No external database required!** The app uses SQLite which is embedded in the binary.

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs on `http://localhost:5173` and proxies API calls to the backend.

### 3. Open the App

Navigate to [http://localhost:5173](http://localhost:5173), register a new account, and start adding assets!

## 🔌 API Overview

| Method | Endpoint                    | Auth | Description                  |
|--------|-----------------------------|------|------------------------------|
| POST   | `/api/auth/register`        | ❌   | Register a new user          |
| POST   | `/api/auth/login`           | ❌   | Login and get JWT token      |
| GET    | `/api/categories`           | ✅   | List all categories          |
| POST   | `/api/categories`           | ✅   | Create a new category        |
| DELETE | `/api/categories/{id}`      | ✅   | Delete a category            |
| GET    | `/api/assets`               | ✅   | List all assets              |
| POST   | `/api/assets`               | ✅   | Create a new asset           |
| DELETE | `/api/assets/{id}`          | ✅   | Delete an asset              |
| GET    | `/api/stats`                | ✅   | Dashboard statistics         |
| GET    | `/api/maintenance/{asset_id}` | ✅ | List maintenance logs for an asset |
| POST   | `/api/maintenance`          | ✅   | Create a maintenance log     |
| GET    | `/health`                   | ❌   | Health check                 |

> All authenticated endpoints require a `Authorization: Bearer <token>` header.

See [backend/README.md](backend/README.md) for detailed request/response schemas.

## 🗄️ Database Schema

![4 tables: users, categories, assets, maintenance_logs]

- **users** — id, name, email, password_hash, timestamps
- **categories** — id, user_id (FK), name, icon, color, timestamps
- **assets** — id, user_id (FK), category_id (FK), name, description, brand, model, serial_number, price, purchased_at, warranty_expires_at, status (enum: active/broken/repairing/retired), location, image_url, timestamps
- **maintenance_logs** — id, asset_id (FK), title, description, cost, performed_at, next_maintenance_at, timestamps

Migrations are located in `backend/migrations/` and run automatically via SQLx.

## 📄 License

Private project.
