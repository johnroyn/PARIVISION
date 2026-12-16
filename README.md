# PARIVISION — Laravel API + Expo Mobile App

A full-stack task manager for the ITM 112 / Free Elec. 104 finals project.

- **Backend:** Laravel 12 REST API with Laravel Sanctum token authentication
- **Mobile:** React Native app built with Expo SDK 58 and Expo Router
- **Web:** React + Vite dashboard (optional companion frontend)
- **Database:** SQLite

Users register or log in once and stay signed in on the phone through SecureStore.
Each user only sees their own tasks. The mobile app supports listing, viewing,
creating, editing, marking done/pending, filtering, and deleting tasks.

---

## Repository structure

```text
PARIVISION/
├── backend/     Laravel API, Sanctum auth, tasks table and endpoints
├── mobile/      Expo / React Native companion app
├── frontend/    React web dashboard (optional)
├── .gitignore
└── README.md
```

---

## Prerequisites

- PHP 8.2+ with the SQLite extension
- Composer
- Node.js 20+ and npm
- Expo Go on an Android or iOS phone (SDK 58 compatible)

---

## 1. Start the Laravel API

```powershell
cd backend
composer install
copy .env.example .env
php artisan key:generate
New-Item -ItemType File -Path database/database.sqlite -Force
php artisan migrate
php artisan serve --host=0.0.0.0 --port=8000
```

On macOS/Linux use `cp .env.example .env` and `touch database/database.sqlite` instead.

The API is available at `http://127.0.0.1:8000`. Bind to `0.0.0.0` so a phone on
the same Wi-Fi can reach it. Restart `php artisan serve` after changing API routes.

### Backend environment

The default `backend/.env.example` uses SQLite:

```env
DB_CONNECTION=sqlite
```

No separate database server is required.

---

## 2. Start the Expo mobile app

```powershell
cd mobile
npm install
copy .env.example .env
npx expo start -c
```

Edit `mobile/.env` and use your computer's LAN IP address, not `localhost`:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:8000
```

Find the address with `ipconfig` (Windows) or `ifconfig` (macOS/Linux). The phone
and computer must be on the same Wi-Fi network. Scan the QR code with Expo Go.

If the phone cannot reach the API:

- Confirm `php artisan serve --host=0.0.0.0 --port=8000` is running.
- Allow PHP through the Windows firewall, or temporarily use a phone hotspot.
- Never use `127.0.0.1` or `localhost` in `mobile/.env`; on a phone those point to
  the phone itself.
- Restart Expo with `npx expo start -c` after editing `.env`.

---

## 3. Optional web dashboard

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

The Vite app runs at `http://localhost:5173` and proxies `/api` requests to the
Laravel API.

---

## Mobile features

- Token-based login and registration through Laravel Sanctum
- Token stored with `expo-secure-store`; session restored on app launch
- Automatic sign-out and redirect when the API returns `401`
- Stack navigation with protected routes, plus bottom tabs for Tasks and Profile
- Task list with All / Pending / Done filters
- Pull-to-refresh and reload-on-focus
- Task details with description, status, and owner-only access
- Create task, edit title/description, toggle status, and delete with confirmation
- Loading indicators and Laravel validation errors shown on screen

---

## API reference

Base URL: `http://<server-address>:8000/api`

All responses are JSON. Protected routes require:

```http
Accept: application/json
Content-Type: application/json
Authorization: Bearer <sanctum_token>
```

| Method | Route | Auth | Payload | Success response |
|---|---|---|:---:|---|
| POST | `/api/register` | No | `name`, `email`, `password`, `password_confirmation` | `201` — `message`, `user`, `token` |
| POST | `/api/login` | No | `email`, `password` | `200` — `message`, `user`, `token` |
| GET | `/api/user` | Yes | — | `200` — `user` |
| POST | `/api/logout` | Yes | — | `200` — `message` |
| GET | `/api/tasks` | Yes | — | `200` — `tasks` (newest first) |
| POST | `/api/tasks` | Yes | `title` (required, max 100), `description` (optional, max 1000) | `201` — `task` |
| GET | `/api/tasks/{id}` | Yes | — | `200` — `task` |
| PATCH | `/api/tasks/{id}` | Yes | Any of `title`, `description`, `status` (`pending` or `done`) | `200` — `task` |
| DELETE | `/api/tasks/{id}` | Yes | — | `200` — `message` |

Tasks are always looked up through the authenticated user, so one user cannot
view, edit, or delete another user's task; those requests return `404`.

### Error responses

| Status | Meaning | Example |
|---|---|---|
| `401` | Invalid credentials or missing/revoked token | `{ "message": "Unauthenticated." }` |
| `404` | Task not found or belongs to another user | `{ "message": "Not found." }` |
| `422` | Validation failure | `{ "message": "...", "errors": { "title": ["..."] } }` |

### Authentication example

```bash
curl -X POST http://127.0.0.1:8000/api/login \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"password123"}'
```

Use the returned token:

```bash
curl http://127.0.0.1:8000/api/tasks \
  -H "Accept: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Create and edit a task:

```bash
curl -X POST http://127.0.0.1:8000/api/tasks \
  -H "Accept: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Finish finals demo","description":"Test on a physical phone"}'

curl -X PATCH http://127.0.0.1:8000/api/tasks/1 \
  -H "Accept: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"done"}'
```

---

## Verification

- Backend: migrations and route registration pass. PHPUnit requires a
  `phpunit.xml.dist` file to run the test suite.
- Frontend: `npm run build` produces the Vite production bundle successfully.
- Mobile: Expo lint and TypeScript checks pass, and
  `npx expo export --platform android` bundles the app successfully.
- Physical-device checklist: register, log in, create a task, edit it, mark it
  done, filter Pending/Done, delete it, pull to refresh, and confirm a server
  outage shows a friendly error.
