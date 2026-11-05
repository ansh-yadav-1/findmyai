# FindMyAI ⚡

> **Discover, organize, and curate the best AI tools tailored to your daily workflow.**  
> Powered by Google Gemini AI, MongoDB Atlas, and a cyber-modern Neon Green & Black interface.

[![React](https://img.shields.io/badge/React-19.3-00ff66?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.3-000000?style=for-the-badge&logo=tailwindcss&logoColor=00ff66)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-24-000000?style=for-the-badge&logo=nodedotjs&logoColor=00ff66)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.3-000000?style=for-the-badge&logo=express&logoColor=00ff66)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-9.1-00ff66?style=for-the-badge&logo=mongodb&logoColor=black)](https://www.mongodb.com/atlas)
[![Gemini API](https://img.shields.io/badge/Gemini_2.5_Flash-AI-000000?style=for-the-badge&logo=google&logoColor=00ff66)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-00ff66?style=for-the-badge&logoColor=black)](LICENSE)

---

## 🌐 Live Demo & Repository

- **Live Application**: [https://findmyai-preview.vercel.app](https://findmyai-preview.vercel.app) *(Replace with your production deployment URL)*
- **Backend API**: [https://findmyai-api.onrender.com](https://findmyai-api.onrender.com) *(Replace with your backend deployment URL)*
- **GitHub Repository**: [https://github.com/your-username/findmyai](https://github.com/your-username/findmyai)

---

## 📸 Screenshots Showcase

*(Drop your screenshot captures into `assets/screenshots/` to display them here)*

| AI Task Discovery (`/discover`) | Catalogue & Filtering (`/explore`) |
|:---:|:---:|
| ![Task Discovery](assets/screenshots/discover-preview.png) | ![Explore Tools](assets/screenshots/explore-preview.png) |

| Personal Collections (`/collections`) | Save to Collection Modal |
|:---:|:---:|
| ![Collections Dashboard](assets/screenshots/collections-preview.png) | ![Save Modal](assets/screenshots/save-modal-preview.png) |

---

## ⚡ Key Highlights & Features

### 1. 🤖 AI-Powered Task Discovery
- Natural language intent extraction using **Google Gemini 2.5 Flash** (`@google/genai`).
- Convert queries like *"convert 2-hour lecture recordings into study flashcards and quiz questions"* into semantic capability tags.
- Performs regex & keyword matching against names, descriptions, categories, tags, and features.

### 2. 🔍 84+ Verified AI Tools Catalogue
- Curated index of leading tools spanning LLMs, Coding Assistants, Computer Vision, Voice & Speech, Data Analysis, and Automation.
- Real-time client-side and server-side filtering:
  - **Category**: AI Assistant, Coding, Video, Audio, Image Generation, Productivity, Writing, Research, Data Analysis.
  - **Pricing Model**: Free, Freemium, Paid, Open Source, Unknown.
  - **Search & Sort**: Full-text regex search and A-Z / Z-A sorting.

### 3. 🖼️ 100% Brand Logo Coverage
- All 84 tools are populated with verified high-resolution logos (Google Favicon CDN, GitHub Organization avatars, and official vector icons).
- Graceful UI fallback: if any brand icon fails to load, `ToolCard` automatically renders a styled monospace initial-letter badge.
- Direct **"Visit Site ↗"** buttons opening the official URL in a secured new tab (`rel="noopener noreferrer"`).

### 4. 🔐 Enterprise JWT Authentication & Session Hydration
- **Password Security**: Salted password hashing with bcrypt (12 rounds).
- **Session Verification**: Dedicated `/api/auth/me` endpoint verifying JWT signatures on page refresh.
- **Route Protection**: Reusable `ProtectedRoute` and `PublicOnlyRoute` wrappers preserving intended redirect routes.
- **Unauthorized Interception**: Axios response interceptors cleanly catch expired `401` states without redirect loops.

### 5. 📁 Personal Tool Collections & Bookmarking
- Create, rename, view, and delete personal AI tool collections.
- **1-Click Modal**: Save any tool into existing collections or spin up a new collection inline.
- **Server-Side Isolation**: Strict cross-user ownership authorization. User A cannot read, mutate, or delete User B's collections.
- **Duplicate Prevention**: Rejects duplicate tool saves with HTTP `409 Conflict`.

### 6. 🎨 Cyberpunk Neon Green & Black Aesthetic
- Built with **Tailwind CSS v4** on top of a dark obsidian (`#050505`) base.
- Glowing neon emerald accents, custom neon scrollbars, responsive mobile navigation drawers, and sleek loading states.

---

## 🏗️ Architecture

```mermaid
flowchart TD
    subgraph Client["React 19 + Vite (Frontend)"]
        UI["Cyberpunk UI Components"]
        AuthCtx["AuthContext & useAuth()"]
        Axios["Centralized Axios Client<br/>(Bearer Interceptor)"]
        UI --> AuthCtx
        AuthCtx --> Axios
    end

    subgraph Server["Express 5 REST API (Backend)"]
        Middleware["JWT protect Middleware"]
        AuthCtrl["auth.controller.js"]
        ToolCtrl["tool.controller.js"]
        ColCtrl["collection.controller.js"]
        GeminiSvc["gemini.service.js"]
        
        Axios -->|HTTP Requests| Middleware
        Middleware --> AuthCtrl
        Middleware --> ColCtrl
        Axios --> ToolCtrl
        ToolCtrl --> GeminiSvc
    end

    subgraph Cloud["External Services & Storage"]
        Atlas[("MongoDB Atlas Database<br/>84 Tools | Users | Collections")]
        GeminiAPI["Google Gemini 2.5 Flash API"]
        
        AuthCtrl --> Atlas
        ColCtrl --> Atlas
        ToolCtrl --> Atlas
        GeminiSvc --> GeminiAPI
    end
```

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: [React 19](https://react.dev/) + [Vite 8](https://vitejs.dev/)
- **Routing**: [React Router DOM v7](https://reactrouter.com/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) + `@tailwindcss/vite`
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Code Quality**: [Oxlint](https://oxc.rs/docs/guide/usage/linter.html) (0 errors, 0 warnings)

### Backend
- **Runtime**: [Node.js](https://nodejs.org/) (ES Modules)
- **Server Framework**: [Express 5](https://expressjs.com/)
- **Database & ODM**: [MongoDB Atlas](https://www.mongodb.com/atlas) + [Mongoose 9](https://mongoosejs.com/)
- **Authentication**: [JSON Web Tokens (jsonwebtoken)](https://jwt.io/) + [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
- **AI Engine**: [@google/genai](https://www.npmjs.com/package/@google/genai) (`gemini-2.5-flash`)
- **CORS & Environment**: `cors`, `dotenv`

---

## 📡 API Reference

### Authentication Endpoints (`/api/auth`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`) $\rightarrow$ returns JWT + safe user |
| `POST` | `/api/auth/login` | Public | Authenticate user with credentials $\rightarrow$ returns JWT + safe user |
| `GET` | `/api/auth/me` | **Bearer** | Return current authenticated user profile |

### Collections Endpoints (`/api/collections` or `/api/collection`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/collections` | **Bearer** | List all personal collections for active user (populated tools) |
| `POST` | `/api/collections` | **Bearer** | Create a new collection (`name`, `description`) |
| `GET` | `/api/collections/:id` | **Bearer** | Fetch specific collection with populated tools (ownership enforced) |
| `PATCH` | `/api/collections/:id` | **Bearer** | Update collection name and/or description |
| `DELETE` | `/api/collections/:id` | **Bearer** | Delete collection (ownership enforced) |
| `POST` | `/api/collections/:id/tools` | **Bearer** | Add tool to collection (`toolId`) $\rightarrow$ rejects duplicates (409) |
| `DELETE` | `/api/collections/:id/tools/:toolId`| **Bearer** | Remove tool from collection |

### Tools Endpoints (`/api/tools`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/tools` | Public | List tools with search query, category, pricing filter, and sorting |
| `GET` | `/api/tools/:id` | Public | Get complete tool specifications by ObjectId |
| `GET` | `/api/tools/find?task=...` | Public | Semantic AI search extracting keywords via Gemini 2.5 Flash |
| `GET` | `/api/health` | Public | Server health status check |

---

## 🚀 Quickstart & Installation

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **MongoDB Atlas** account (or local MongoDB instance)
- **Google Gemini API Key** ([Get free key here](https://aistudio.google.com/))

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/findmyai.git
cd findmyai
```

### 2. Configure Backend Environment
Navigate to `server` and copy the environment template:
```bash
cd server
cp .env.example .env
```
Fill in your configuration:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/findmyai?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_google_gemini_api_key
```

Install dependencies:
```bash
npm install
```

*(Optional) Seed the 84-tool catalogue into MongoDB Atlas:*
```bash
node scripts/importTools.js
node scripts/updateLogos.js
```

Start the backend:
```bash
npm run dev   # Runs on http://localhost:5000
```

### 3. Configure Frontend Environment
In a separate terminal, navigate to `client`:
```bash
cd client
cp .env.example .env
```
Ensure `VITE_API_URL` points to your backend:
```env
VITE_API_URL=http://localhost:5000/api
```

Install dependencies & launch Vite:
```bash
npm install
npm run dev   # Runs on http://localhost:5173
```

Visit **`http://localhost:5173`** in your browser!

---

## 🧪 Testing & Verification

### Run Full Backend Verification Suite
Execute automated test assertions covering registration, login, JWT validation, cross-user security isolation, collections CRUD, duplicate prevention, and Gemini AI task discovery:
```bash
cd server
npm test
```
*Output:*
```text
✓ PASS: Found sample tool in database
✓ PASS: Registration of User 1 (Status: 201)
✓ PASS: Duplicate registration rejected (Status: 409)
✓ PASS: Login with valid credentials (Status: 200)
✓ PASS: Incorrect password rejected (Status: 401)
✓ PASS: Unauthenticated collection access rejected (401)
✓ PASS: Authenticated collection creation
✓ PASS: Prevent duplicate tool in same collection (409)
✓ PASS: Cross-user collection read blocked (404/denied)
✓ PASS: Cross-user collection deletion blocked (404/denied)
✓ PASS: 84 tools catalogue preserved
✓ PASS: Gemini AI task discovery works
Test Summary: 21/21 tests passed.
```

### Run Frontend Linter & Production Build
```bash
cd client
npm run lint    # Oxlint check (0 warnings, 0 errors)
npm run build   # Production Vite bundle compilation
```

---

## 🚢 Deployment Guide

### Deploying Frontend to Vercel
1. Connect your GitHub repository to [Vercel](https://vercel.com/).
2. Set Root Directory to `client`.
3. Set Framework to `Vite`.
4. Add Environment Variable:
   - `VITE_API_URL` = `https://your-backend-api.onrender.com/api`
5. Click **Deploy**.

### Deploying Backend to Render / Railway
1. Create a new Web Service on [Render](https://render.com/) or [Railway](https://railway.app/).
2. Set Root Directory to `server`.
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Configure Environment Variables: `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `GEMINI_API_KEY`.
6. Click **Deploy**.

---

## 📁 Repository Structure

```
FindMyAi/
├── assets/
│   └── screenshots/          # Repository showcase previews
├── client/                   # Frontend React 19 application
│   ├── components/
│   │   ├── collections/      # Collections overview, details & save modal
│   │   ├── tools/            # Tool detail view
│   │   ├── Login.jsx         # Sign in page
│   │   ├── Signup.jsx        # Registration page
│   │   ├── Navbar.jsx        # Cyberpunk navigation bar
│   │   ├── TaskDiscovery.jsx # Gemini-powered AI search
│   │   ├── ToolCard.jsx      # Reusable tool card with logos & visit button
│   │   ├── ToolDirectory.jsx # Search, category & pricing catalogue
│   │   ├── ProtectedRoute.jsx# Auth gatekeeper
│   │   └── PublicOnlyRoute.jsx
│   ├── context/
│   │   ├── AuthContext.jsx   # Auth state provider
│   │   └── useAuth.js        # Reusable auth hook
│   ├── services/
│   │   └── api.js            # Axios client with interceptors
│   ├── src/
│   │   ├── App.jsx           # React Router route registry
│   │   ├── index.css         # Tailwind v4 styles & neon effects
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/                   # Backend Express 5 REST API
│   ├── config/               # MongoDB connection
│   ├── controllers/          # Auth, tool & collection controllers
│   ├── data/
│   │   └── tools.json        # 84-tool catalogue with logos
│   ├── middleware/           # JWT bearer verification middleware
│   ├── models/               # Mongoose User, Tool, Collection schemas
│   ├── routes/               # Modular Express API routers
│   ├── scripts/              # Data seeding & logo migration scripts
│   ├── services/             # Google Gemini 2.5 Flash SDK integration
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
└── README.md
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
