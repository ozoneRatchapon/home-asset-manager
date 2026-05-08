# Backend — Home Asset Manager

Rust/Axum REST API backed by PostgreSQL with SQLx.

## Setup

### Environment Variables

Create a `.env` file in this directory (or copy from the root `.env.example`):

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/home_asset_db
JWT_SECRET=your-secret-key-change-in-production
PORT=3000
RUST_LOG=info
```

### Run

```bash
# Install dependencies & run
cargo run

# Or build for release
cargo build --release
./target/release/backend
```

Database migrations run automatically on startup.

### Database (via Docker Compose)

From the project root:

```bash
docker compose up -d
```

## API Reference

### Base URL

```
http://localhost:3000
```

### Health Check

```
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "service": "home-asset-manager"
}
```

---

## Authentication

All protected endpoints require a `Authorization: Bearer <token>` header.

### Register

```
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123"
}
```

**Validation:**
- `name`: minimum 2 characters
- `email`: valid email format
- `password`: minimum 6 characters

**Response `200`:**
```json
{
  "user": {
    "id": "01234567-89ab-cdef-0123-456789abcdef",
    "name": "John Doe",
    "email": "john@example.com",
    "created_at": "2025-01-01T00:00:00Z",
    "updated_at": "2025-01-01T00:00:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Login

```
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

**Response `200`:** Same as register.

**Error `401`:**
```json
{ "error": "Unauthorized" }
```

---

## Categories

### List Categories

```
GET /api/categories
```

**Response `200`:**
```json
[
  {
    "id": "uuid",
    "user_id": "uuid",
    "name": "Electronics",
    "icon": "laptop",
    "color": "#3b82f6",
    "created_at": "2025-01-01T00:00:00Z"
  }
]
```

### Create Category

```
POST /api/categories
```

**Request Body:**
```json
{
  "name": "Furniture",
  "icon": "sofa",
  "color": "#10b981"
}
```

- `icon` and `color` are optional.

**Response `200`:** Returns the created category object.

### Delete Category

```
DELETE /api/categories/{id}
```

**Response `204`:** No content.

---

## Assets

### List Assets

```
GET /api/assets
```

**Response `200`:**
```json
[
  {
    "id": "uuid",
    "user_id": "uuid",
    "category_id": "uuid",
    "name": "MacBook Pro 14\"",
    "description": "Work laptop",
    "brand": "Apple",
    "model": "M4 Pro",
    "serial_number": "C02X...",
    "price": 69900.00,
    "purchased_at": "2024-06-15",
    "warranty_expires_at": "2027-06-15",
    "status": "active",
    "location": "Office desk",
    "image_url": null,
    "created_at": "2025-01-01T00:00:00Z",
    "updated_at": "2025-01-01T00:00:00Z"
  }
]
```

### Create Asset

```
POST /api/assets
```

**Request Body:**
```json
{
  "name": "Sony TV 65\"",
  "category_id": "uuid",
  "description": "Living room TV",
  "brand": "Sony",
  "model": "XR-65A95L",
  "serial_number": "SN12345",
  "price": 45000.00,
  "purchased_at": "2024-03-20",
  "warranty_expires_at": "2027-03-20",
  "status": "active",
  "location": "Living room",
  "image_url": null
}
```

- All fields except `name` are optional.
- `status` defaults to `"active"` if not provided. Possible values: `"active"`, `"broken"`, `"repairing"`, `"retired"`.
- `price` is a decimal value.

**Response `200`:** Returns the created asset object.

### Delete Asset

```
DELETE /api/assets/{id}
```

**Response `204`:** No content.

---

## Statistics

### Dashboard Stats

```
GET /api/stats
```

**Response `200`:**
```json
{
  "total_assets": 12,
  "total_value": 350000.00,
  "active_count": 10,
  "broken_count": 1,
  "repairing_count": 1,
  "category_breakdown": [
    {
      "category_name": "Electronics",
      "count": 5,
      "total_value": 200000.00
    },
    {
      "category_name": "Furniture",
      "count": 7,
      "total_value": 150000.00
    }
  ],
  "recent_assets": [
    {
      "id": "uuid",
      "name": "MacBook Pro",
      "price": 69900.00,
      "status": "active",
      "created_at": "2025-01-15T10:30:00Z"
    }
  ]
}
```

---

## Maintenance Logs

### List Maintenance Logs for an Asset

```
GET /api/maintenance/{asset_id}
```

**Response `200`:**
```json
[
  {
    "id": "uuid",
    "asset_id": "uuid",
    "title": "Battery replacement",
    "description": "Replaced degraded battery at Apple Store",
    "cost": 3500.00,
    "performed_at": "2025-01-10",
    "next_maintenance_at": "2026-01-10",
    "created_at": "2025-01-10T08:00:00Z"
  }
]
```

### Create Maintenance Log

```
POST /api/maintenance
```

**Request Body:**
```json
{
  "asset_id": "uuid",
  "title": "Annual AC cleaning",
  "description": "Cleaned filters and coils",
  "cost": 500.00,
  "performed_at": "2025-01-15",
  "next_maintenance_at": "2026-01-15"
}
```

- `description`, `cost`, and `next_maintenance_at` are optional.
- The asset must belong to the authenticated user.

**Response `200`:** Returns the created maintenance log.

---

## Error Responses

All errors follow this format:

```json
{ "error": "Error message" }
```

| Status | When                            |
|--------|---------------------------------|
| 400    | Validation error / bad request  |
| 401    | Missing or invalid JWT token    |
| 404    | Resource not found              |
| 500    | Database or internal error      |

## Database Migrations

Migrations are in `./migrations/` and run automatically on startup via `sqlx::migrate!()`.

| Migration | Description             |
|-----------|-------------------------|
| 0001      | Create `users` table    |
| 0002      | Create `categories` table |
| 0003      | Create `assets` table + `asset_status` enum |
| 0004      | Create `maintenance_logs` table |

## Deployment (Fly.io)

```bash
fly deploy
```

The included `Dockerfile` uses a multi-stage build with `cargo-chef` for optimal caching.
