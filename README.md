# PLANEXA — AI Travel Planner

> Discover destinations, generate curated day-by-day itineraries with hotel picks, and manage your saved trips across a full-stack workspace.

[![Live App](https://img.shields.io/badge/Live%20App-planexa--trip--planner.vercel.app-1B9EB2?style=flat-square&logo=vercel)](https://planexa-trip-planner.vercel.app/)
[![Portfolio](https://img.shields.io/badge/Portfolio-Bikila%20Keneni-0E3F4E?style=flat-square)](https://bikila-keneni.vercel.app/)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react)
![Express](https://img.shields.io/badge/Express-Backend-000000?style=flat-square&logo=express)
![Redis](https://img.shields.io/badge/Redis-Caching-DC382D?style=flat-square&logo=redis)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%26%20Firestore-FFCA28?style=flat-square&logo=firebase)
![License](https://img.shields.io/badge/License-MIT-22C55E?style=flat-square)

**Live Demo:** [https://planexa-trip-planner.vercel.app/](https://planexa-trip-planner.vercel.app/) · **Developer Portfolio:** [https://bikila-keneni.vercel.app/](https://bikila-keneni.vercel.app/)

---

## Visual Preview

### Landing Experience
Interactive hero showcase with quick trip planning controls, curated destination highlights, and responsive flight-path animations.

![Planexa Landing Hero](./frontend/public/herosection.png)

### Traveler Dashboard
Personalized signed-in workspace featuring the `#0E3F4E` collapsible navigation rail, dynamic destination spotlight, interactive date-window calendar, paginated trip feeds, favorite toggles, and per-email search history.

![Planexa Traveler Dashboard](./frontend/public/dashboard.png)

### Split-Screen Authentication
Unified Email/Password login and registration powered by Firebase Authentication alongside Google OAuth 2.0 sign-in.

![Planexa Authentication Page](./frontend/public/authpage.png)

---

## Key Features

- **Interactive 4-Step Itinerary Builder:** Choose destination autocomplete suggestions, trip length (1–10 days), budget tier (`Cheap`, `Moderate`, `Luxury`), and travel companions with a live sticky trip blueprint preview.
- **Structured AI Itinerary Generation:** Dedicated Express backend calls Groq chat completions to return hotels, pricing ranges, ratings, geo-coordinates, and multi-day itineraries in strict JSON format.
- **Destination Explorer & Quick Prefill:** Browse curated places filtered by budget tier, watch embedded destination tours, or jump straight into `/create-trip` prefilled.
- **Dual Authentication:** Supports both **Google OAuth 2.0** and **Firebase Email/Password** sign-in & sign-up with persistent sessions.
- **Indexed Database & Cursor Pagination:** Composite-indexed Cloud Firestore queries (`AITrips` and `SearchHistory`), multi-tab IndexedDB persistence, and cursor-based paginated feeds across Dashboard, My Trips, Explore, and Trip Views.
- **Redis + L1 Caching Layer:** Backend proxies Groq, Mapbox Geocoding v6, Mapbox Static Maps, and Wikipedia media behind single-flight request deduplication, L1 LRU memory caching, optional Redis (`REDIS_URL`), HTTP `Cache-Control`, and gzip compression.

---

## Tech Stack & Hosting

| Layer | Technology | Hosting |
|---|---|---|
| Frontend | React 19, Vite, Tailwind CSS, shadcn/ui, Framer Motion, React Router | **Vercel** (`frontend/`) |
| Backend API | Node.js (20+), Express, Axios, Compression | **Render** (`backend/`) |
| Cache Layer | `ioredis` (L2 Redis) + Bounded L1 Memory Cache | **Render Key Value / Redis** |
| Auth & Database | Firebase Authentication + Cloud Firestore | **Firebase** |
| AI & Places APIs | Groq API, Mapbox Geocoding v6 & Static Maps, Wikipedia Media API | Proxied via Render Backend |

---

## Required APIs & Keys (For Installation)

If you want to clone and run PLANEXA yourself, gather credentials from these services:

| Service / API | Purpose | Where Configured | Required? |
|---|---|---|---|
| **Groq API** (`console.groq.com`) | Generates hotel recommendations and day-by-day itineraries | `backend/.env` (`GROQ_API_KEY`) | Yes |
| **Mapbox API** (`account.mapbox.com`) | Place autocomplete, geocoding coordinates, and fallback static maps | `backend/.env` (`MAPBOX_ACCESS_TOKEN`) | Yes |
| **Firebase Project** (`console.firebase.google.com`) | Cloud Firestore (`AITrips`, `SearchHistory`) and Email/Password Auth | `frontend/.env` (`VITE_FIREBASE_*`) | Yes |
| **Google Cloud OAuth 2.0** (`console.cloud.google.com`) | Google Sign-In button (`@react-oauth/google`) | `frontend/.env` (`VITE_GOOGLE_AUTH_CLIENT_ID`) | Yes |
| **Redis** (Render Key Value / Upstash / local Redis) | Distributed backend caching (`redis+memory`); automatically falls back to L1 memory if omitted | `backend/.env` (`REDIS_URL`) | Optional (Recommended) |

---

## Project Structure

```text
PLANEXA/
├── backend/                  # Express API server (Render deployment root)
│   ├── src/                  # config/, routes/, services/, and server.js
│   └── package.json          # Backend dependencies and start script
├── frontend/                 # React + Vite web client (Vercel deployment root)
│   ├── public/               # Screenshots, static images, circular icons & manifest
│   ├── src/                  # Pages, reusable components, context, constants & services
│   ├── index.html            # Root HTML shell with favicons and fonts
│   ├── vercel.json           # Vercel SPA routing rewrites
│   └── vite.config.js        # Vite build chunking and /api dev proxy
├── firebase.json             # Firebase config pointing to Firestore indexes
├── firestore.indexes.json    # Composite indexes for AITrips & SearchHistory
├── package.json              # Root scripts for installing and running both apps
├── render.yaml               # Render Blueprint for backend deployment
└── README.md                 # Project overview, APIs & deployment guide
```

- **`backend/src/`**: Express entry point (`server.js`), environment and optional Redis setup (`config/`), REST API endpoints (`routes/` for health, places, and trips), and Groq AI, Mapbox, and hybrid L1/Redis caching modules (`services/`).
- **`frontend/public/`**: Destination photography, README preview screenshots (`herosection.png`, `dashboard.png`, `authpage.png`), circular multi-device favicons, Apple touch icon, and `site.webmanifest`.
- **`frontend/src/`**: Route views (`dashboard/`, `create-trip/`, `explore/`, `my-trips/`, `view-trip/`, `login/`), layout and UI `components/`, Firebase & pagination `context/`, API & Firestore `service/` clients, `constants/`, `assets/`, and `lib/`.

---

## Local Installation & Setup

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/Biko-KHM/PLANEXA.git
cd PLANEXA
npm run install:all
```

### 2. Configure Environment Variables

Create **`backend/.env`** *(never commit `.env` files to Git)*:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
ALLOW_VERCEL_PREVIEWS=false
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
MAPBOX_ACCESS_TOKEN=your_mapbox_access_token
# Optional Redis connection string (falls back to in-memory LRU cache if omitted)
REDIS_URL=
```

Create **`frontend/.env`**:

```env
# Leave empty locally to use Vite's /api proxy to localhost:5000
# Set to your live Render backend URL in Vercel production
VITE_API_BASE_URL=
VITE_GOOGLE_AUTH_CLIENT_ID=your_google_oauth_client_id
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### 3. Deploy Firestore Indexes (Recommended)

```bash
npx firebase-tools deploy --only firestore:indexes
```

### 4. Run Backend and Frontend Locally

Open two terminals in the project root:

```bash
# Terminal 1 — Express backend (port 5000)
npm run dev:backend

# Terminal 2 — Vite frontend (port 5173, proxies /api/* -> localhost:5000)
npm run dev:frontend
```

---

## Deployment Overview (Render + Vercel + Firebase)

1. **Render (Backend):** Deploy `backend/` using [render.yaml](./render.yaml) (`Root Directory: backend`, `Build: npm install`, `Start: npm start`, `Health Check: /api/health`) and add `GROQ_API_KEY`, `MAPBOX_ACCESS_TOKEN`, `FRONTEND_URL`, and optional `REDIS_URL`.
2. **Vercel (Frontend):** Import the repo with **Root Directory** set to `frontend`, Framework Preset **Vite**, and set `VITE_API_BASE_URL` to your Render backend URL along with your `VITE_FIREBASE_*` and `VITE_GOOGLE_AUTH_CLIENT_ID` variables.
3. **Firebase & Google OAuth:** Add your Vercel domain under **Firebase Console -> Authentication -> Settings -> Authorized domains** (enable Email/Password sign-in) and add `https://<your-vercel-domain>` to **Authorized JavaScript origins** in Google Cloud Console.

---

## Author & License

Built by **Bikila Keneni** — [Portfolio](https://bikila-keneni.vercel.app/) · [Live App](https://planexa-trip-planner.vercel.app/)

Licensed under the [MIT License](./LICENSE).
