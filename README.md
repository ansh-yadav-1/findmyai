<div align="center">

# FindMyAI ⚡

**An AI-powered tools discovery platform and personal collections manager built on the MERN stack.**  
Describe what you want to accomplish in plain English, let **Google Gemini 2.5 Flash** extract the exact capabilities needed, explore an **84-tool verified catalogue**, and organize your stack into personal collections.

[![React](https://img.shields.io/badge/React-19.3-00ff66?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.3-000000?style=for-the-badge&logo=vite&logoColor=00ff66)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.3-000000?style=for-the-badge&logo=tailwindcss&logoColor=00ff66)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-5.3-000000?style=for-the-badge&logo=express&logoColor=00ff66)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-Mongoose_9-00ff66?style=for-the-badge&logo=mongodb&logoColor=black)](https://www.mongodb.com/atlas)
[![Gemini API](https://img.shields.io/badge/Gemini_2.5_Flash-AI-000000?style=for-the-badge&logo=google&logoColor=00ff66)](https://ai.google.dev/)

[Features](#-key-features) • [Screenshots](#-screenshots) • [Architecture](#%EF%B8%8F-architecture) • [API Reference](#-api-reference) • [Quickstart](#-quickstart--local-setup) • [Deployment](#-deployment)

</div>

---

## 📸 Screenshots

### AI-Powered Task Discovery (`/discover`)
Describe a goal in natural language; Gemini extracts semantic capability tags (`#video lecture summarizer`, `#flashcard creator from video`) and matches tools from the catalogue.

![AI Task Discovery](assets/screenshots/discover-preview.png)

### Explore 84 AI Tools (`/explore`)
Real-time search, category filtering, pricing filtering, alphabetical sorting, brand logos across all 84 tools, and direct **Visit Site** links.

![Explore AI Tools](assets/screenshots/explore-preview.png)

### Save-to-Collection Workflow & Inline Creation
Click **Save** from any card or detail page to add tools to existing collections, toggle removal, or create a new collection inline. Guest clicks redirect to `/login` and automatically resume the save modal upon authentication.

| Save to Collection Modal | Tool Detail View (`/tools/:id`) |
|:---:|:---:|
| ![Save Modal](assets/screenshots/save-modal-preview.png) | ![Tool Detail](assets/screenshots/tool-detail-preview.png) |

### Personal Collections Workspace (`/collections` & `/collections/:id`)
Protected per-user collections with tool counts, rename/edit/delete controls, and a dedicated collection view reusing `ToolCard`.

| Collections Overview (`/collections`) | Individual Collection (`/collections/:id`) |
|:---:|:---:|
| ![Collections Overview](assets/screenshots/collections-preview.png) | ![Collection Detail](assets/screenshots/collection-detail-preview.png) |

---

## ✨ Key Features

- **🤖 Gemini-Powered Semantic Discovery**: Converts natural-language user tasks into 3–6 capability search phrases via `@google/genai` (`gemini-2.5-flash`) and matches across tool names, descriptions, categories, tags, and features.
- **📚 84-Tool Verified Directory**: Curated catalogue spanning AI Assistants, Coding, Research, Data Analysis, Image Generation, Video, Audio, Writing, Productivity, and Automation—complete with populated brand logos and resilient initial-letter fallbacks.
- **🔐 JWT Authentication & Route Guards**:
  - `bcryptjs` password hashing (12 salt rounds) and configurable JWT expiration (`JWT_EXPIRES_IN`).
  - Session hydration on refresh via `GET /api/auth/me` and global `401` handling in Axios interceptors.
  - Reusable `<ProtectedRoute>` (`/collections`, `/collections/:id`) and `<PublicOnlyRoute>` (`/login`, `/signup`) preserving intended destinations.
- **🔖 End-to-End Save-to-Collection Flow**:
  - Centralized `savedToolIds` synchronization in `AuthContext` so cards show accurate **Saved** status across `/discover`, `/explore`, and `/tools/:id`.
  - Unauthenticated **Save** clicks store `pendingSaveTool`, redirect to `/login`, and automatically re-open the Save modal once signed in.
  - Server-side ownership checks (`{ _id, user: req.userId }`), `ObjectId` validation, and `409 Conflict` duplicate-save prevention.
- **🎨 Neon Obsidian UI**: Dark `#050505` surface palette with neon emerald accents, Tailwind CSS v4 styling, responsive mobile navigation drawer, and zero-error `oxlint` compliance.

---

## 🏗️ Architecture

```mermaid
flowchart TD
    subgraph Client["Frontend — React 19 + Vite 8 + Tailwind CSS v4"]
        Router["React Router v7<br/>/discover · /explore · /tools/:id · /collections · /login · /signup"]
        AuthCtx["AuthContext<br/>User Session · savedToolIds · pendingSaveTool"]
        ApiClient["Axios Client (client/services/api.js)<br/>Bearer Token Interceptor · 401 Event Dispatcher"]
        Router --> AuthCtx
        AuthCtx --> ApiClient
    end

    subgraph Server["Backend — Node.js + Express 5"]
        AuthMw["protect Middleware (JWT Verify)"]
        AuthCtrl["auth.controller.js<br/>Register · Login · GetMe"]
        ToolCtrl["tool.controller.js<br/>Filter · Sort · Detail · Task Search"]
        ColCtrl["collection.controller.js<br/>CRUD · Ownership Checks · Tool Add/Remove"]
        GeminiSvc["gemini.service.js<br/>Capability Phrase Extraction"]

        ApiClient -->|"/api/auth/*"| AuthCtrl
        ApiClient -->|"/api/tools/*"| ToolCtrl
        ApiClient -->|"/api/collections/*"| AuthMw
        AuthMw --> ColCtrl
        ToolCtrl --> GeminiSvc
    end

    subgraph External["Database & AI"]
        Mongo[("MongoDB Atlas<br/>Users · Tools (84) · Collections")]
        Gemini["Google Gemini 2.5 Flash API"]

        AuthCtrl --> Mongo
        ToolCtrl --> Mongo
        ColCtrl --> Mongo
        GeminiSvc --> Gemini
    end
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React `19.3`, Vite `8.3`, React Router DOM `7.18`, Tailwind CSS `4.3` (`@tailwindcss/vite`), Axios `1.21`, Oxlint `1.89` |
| **Backend** | Node.js (ESM), Express `5.3`, Mongoose `9.11`, `jsonwebtoken` `9.0`, `bcryptjs` `3.0`, `cors`, `dotenv` |
| **AI & Data** | `@google/genai` (`gemini-2.5-flash`), MongoDB Atlas |

---

## 📡 API Reference

Base URL: `http://localhost:5000/api`

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Validates `name`, `email`, `password` (min 8 chars), hashes password, returns JWT & safe user |
| `POST` | `/api/auth/login` | Public | Authenticates credentials, returns JWT & safe user |
| `GET` | `/api/auth/me` | **Bearer** | Verifies JWT and returns current user profile |

### Tools (`/api/tools`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/tools` | Public | Lists tools with optional `?search=`, `?category=`, `?pricing=`, `?sort=name \| -name \| featured` |
| `GET` | `/api/tools/find?task=...` | Public | Extracts capability keywords via Gemini and returns up to 20 matching tools |
| `GET` | `/api/tools/:id` | Public | Returns a single tool document by MongoDB `_id` |

### Collections (`/api/collections` — alias `/api/collection`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/collections` | **Bearer** | Lists authenticated user's collections with populated `tools` |
| `POST` | `/api/collections` | **Bearer** | Creates a collection (`name` ≤ 60 chars, `description` ≤ 250 chars) |
| `GET` | `/api/collections/:collectionId` | **Bearer** | Fetches one collection owned by `req.userId` with populated `tools` |
| `PATCH` | `/api/collections/:collectionId` | **Bearer** | Renames or updates description for an owned collection |
| `DELETE` | `/api/collections/:collectionId` | **Bearer** | Deletes an owned collection |
| `POST` | `/api/collections/:collectionId/tools` | **Bearer** | Adds `{ toolId }` to an owned collection (`409` on duplicate) |
| `DELETE` | `/api/collections/:collectionId/tools/:toolId` | **Bearer** | Removes `toolId` from an owned collection |

### Health
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Returns `{ "status": "ok" }` |

---

## 🚀 Quickstart & Local Setup

### Prerequisites
- **Node.js** v18+
- **MongoDB Atlas** cluster URI (or local MongoDB instance)
- **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)

### 1. Clone the Repository
```bash
git clone https://github.com/ansh-yadav-1/findmyai.git
cd findmyai
```

### 2. Configure & Run the Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/findmyai?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_google_gemini_api_key
```

Seed the 84-tool catalogue and brand logos into MongoDB:
```bash
node scripts/importTools.js
node scripts/updateLogos.js
```

Start the Express API:
```bash
npm run dev
```

### 3. Configure & Run the Frontend (`client/`)
In a second terminal:
```bash
cd client
npm install
cp .env.example .env
```

`client/.env` (defaults to `http://localhost:5000/api` if omitted):
```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite development server:
```bash
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## 🧪 Testing & Quality Checks

### Backend Integration Suite (`server/`)
Runs a 21-case auth & collections test suite (`testAuthCollections.js`) plus catalogue & Gemini verification (`verifyToolsGemini.js`):
```bash
cd server
npm test
```
> **Note**: Requires a reachable `MONGODB_URI` and valid `GEMINI_API_KEY` in `server/.env`.

### Frontend Lint & Production Build (`client/`)
```bash
cd client
npm run lint     # Oxlint static check
npm run build    # Vite production bundle
```

---

## 🚢 Deployment

1. **Backend (Render / Railway / Fly.io)**:
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `npm start`
   - Set environment variables: `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `GEMINI_API_KEY`.
2. **Frontend (Vercel / Netlify)**:
   - Root directory: `client`
   - Framework preset: `Vite`
   - Build command: `npm run build` (`dist/`)
   - Set environment variable: `VITE_API_URL=https://<your-backend-domain>/api`.
   - Ensure SPA rewrites route unknown paths to `/index.html` for React Router deep links.

---

## 📁 Project Structure

```text
FindMyAi/
├── assets/
│   └── screenshots/              # Verified UI screenshots used in README
├── client/
│   ├── components/
│   │   ├── collections/
│   │   │   ├── CollectionDetail.jsx
│   │   │   ├── Collections.jsx
│   │   │   └── SaveToCollectionModal.jsx
│   │   ├── tools/
│   │   │   └── ToolDetail.jsx
│   │   ├── Hero.jsx
│   │   ├── Login.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── PublicOnlyRoute.jsx
│   │   ├── Signup.jsx
│   │   ├── TaskDiscovery.jsx
│   │   ├── ToolCard.jsx
│   │   └── ToolDirectory.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── useAuth.js
│   ├── services/
│   │   └── api.js                # Centralized Axios client & API helpers
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .oxlintrc.json
│   └── package.json
├── server/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── collection.controller.js
│   │   └── tool.controller.js
│   ├── data/tools.json           # 84 AI tools with verified logoUrl & metadata
│   ├── middleware/auth.middleware.js
│   ├── models/
│   │   ├── collection.model.js
│   │   ├── tool.model.js
│   │   └── user.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── collection.routes.js
│   │   ├── controller.routes.js  # Backwards-compatible re-export
│   │   └── tool.routes.js
│   ├── scripts/
│   │   ├── importTools.js
│   │   └── updateLogos.js
│   ├── services/gemini.service.js
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   ├── testAuthCollections.js
│   ├── verifyToolsGemini.js
│   └── package.json
└── README.md
```
