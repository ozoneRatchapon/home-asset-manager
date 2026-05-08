# Frontend — Home Asset Manager

React 19 + TypeScript + Vite + Tailwind CSS v4 SPA.

## Setup

```bash
npm install
npm run dev       # Development server on http://localhost:5173
npm run build     # Production build to dist/
npm run preview   # Preview production build
npm run lint      # Run ESLint
```

## Project Structure

```
src/
├── api/
│   ├── client.ts          # Axios instance with JWT interceptor
│   └── categories.ts      # Category API functions
├── components/
│   └── layout/
│       ├── MainLayout.tsx  # Sidebar + content wrapper
│       └── Sidebar.tsx     # Navigation sidebar
├── pages/
│   ├── auth/
│   │   ├── Login.tsx       # Login form
│   │   └── Register.tsx    # Registration form
│   ├── assets/
│   │   ├── AssetList.tsx   # Asset grid with status badges
│   │   └── AddAsset.tsx    # Add asset form with category dropdown
│   ├── categories/
│   │   └── CategoryList.tsx # Category management (add/delete)
│   └── dashboard/
│       └── dashboard.tsx   # Dashboard with stat cards & pie chart
├── stores/
│   └── authStore.ts        # Zustand auth state (user, token, login/logout)
├── types/
│   ├── asset.ts            # Asset & AssetStatus types
│   └── category.ts         # Category types
├── App.tsx                 # Routes & protected route guard
├── main.tsx                # Entry point
└── index.css               # Tailwind CSS v4 import
```

## Key Libraries

| Library               | Purpose                                   |
|-----------------------|-------------------------------------------|
| React 19              | UI framework                              |
| TypeScript            | Type safety                               |
| Vite 7                | Build tool & dev server                   |
| Tailwind CSS v4       | Utility-first styling                     |
| TanStack Query v5     | Server state management & caching         |
| Zustand               | Client-side state (auth)                  |
| Recharts              | Pie chart on dashboard                    |
| Lucide React          | Icon library                              |
| React Router DOM v7   | Client-side routing                       |
| Axios                 | HTTP client with JWT interceptor          |

## Routes

| Path           | Component      | Auth Required | Description             |
|----------------|----------------|---------------|-------------------------|
| `/register`    | Register       | ❌            | Create a new account    |
| `/login`       | Login          | ❌            | Sign in                 |
| `/`            | Dashboard      | ✅            | Overview & statistics   |
| `/assets`      | AssetList      | ✅            | View all assets         |
| `/assets/add`  | AddAsset       | ✅            | Add new asset form      |
| `/categories`  | CategoryList   | ✅            | Manage categories       |
| `/maintenance` | Placeholder    | ✅            | (Coming soon)           |

## Auth Flow

1. User registers or logs in via `/api/auth/register` or `/api/auth/login`
2. Backend returns a JWT token
3. Token is stored in `localStorage` via Zustand `authStore`
4. The Axios interceptor (`src/api/client.ts`) attaches the token to every request as `Authorization: Bearer <token>`
5. `ProtectedRoute` component in `App.tsx` redirects unauthenticated users to `/login`

## API Configuration

The API base URL is configured in `src/api/client.ts`:

```typescript
const api = axios.create({
  baseURL: "http://localhost:3000/api",
});
```

Update this if your backend runs on a different host/port.
