# SARA AI — 5-Agent Startup Intelligence Platform

SARA (Startup Advisor & Resource Accelerator) is an AI-powered platform that takes a startup idea and runs it through a 5-agent pipeline to produce a complete business roadmap — from idea validation to executable task lists and downloadable deliverables.

## 🌐 Live Demo

| | URL |
|---|---|
| **Frontend** | https://sara-agent-x.netlify.app/  |
| **Backend API** | https://hgjghjgg.onrender.com |

---

## 🚀 Features

- **5-Agent AI Pipeline** — Sequential agents for Idea Analysis, Execution Planning, Architecture Design, Task Generation, and Asset Generation
- **Real-time Progress** — Live streaming output from each agent with approve/regenerate controls
- **OTP Email Verification** — Secure signup with email verification via Brevo HTTP API
- **Client-side PDF Export** — Download a styled PDF report of all generated assets (no server needed)
- **Task Manager** — Manage AI-generated and custom tasks with complete/edit/delete support
- **Service Match** — AI-powered matchmaking between startup founders and existing service providers
- **Session Persistence** — Pipeline state saved per user in localStorage
- **Admin Dashboard** — View all registered users and their items

---

## 🏗️ Tech Stack

### Backend (`/backend/agent-5-assets`)
| Layer | Technology |
|---|---|
| Runtime | Node.js + Express |
| Database | MongoDB (Mongoose) |
| AI Models | Groq API (llama-3.3-70b, llama-3.1-8b) |
| Authentication | JWT + bcrypt |
| Email | Brevo HTTP API (HTTPS, Render-compatible) |
| Deployment | Render |

### Frontend (`/frontend/frontend`)
| Layer | Technology |
|---|---|
| Framework | React + Vite |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| PDF Export | jsPDF (client-side) |
| Deployment | Netlify |

---

## 📁 Project Structure

```
├── backend/
│   └── agent-5-assets/
│       ├── controllers/
│       │   └── authController.js    # Signup, login, OTP, password reset
│       ├── models/
│       │   ├── User.js              # User schema
│       │   └── Item.js              # Sales items & tasks (isTask flag)
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── itemRoutes.js
│       │   └── userRoutes.js
│       ├── utils/
│       │   └── disposableEmailDomains.js
│       └── server.js               # Main server: agents 1–5, match-providers
│
└── frontend/
    └── frontend/
        └── src/
            ├── pages/
            │   ├── Dashboard.jsx    # Main pipeline UI
            │   └── Login.jsx
            └── components/
                └── dashboard/
                    ├── TasksTab.jsx
                    └── SettingsTab.jsx
```

---

## ⚙️ Environment Variables

### Backend (`.env`)
```env
GROQ_API_KEY_AGENT12=...      # Agents 1 & 2
GROQ_API_KEY_AGENT34=...      # Agents 3 & 4
GROQ_API_KEY_AGENT5=...       # Agent 5
MONGO_URI=...                  # MongoDB connection string
JWT_SECRET=...                 # JWT signing secret
BREVO_API_KEY=...              # Brevo transactional email API key
```

### Frontend (`.env`)
```env
VITE_API_URL=https://hgjghjgg.onrender.com
```

---

## 🛠️ Local Development

### Backend
```bash
cd backend/agent-5-assets
npm install
npm run dev
```

### Frontend
```bash
cd frontend/frontend
npm install
npm run dev
```

---

## 🚢 Deployment

| Service | Platform | Notes |
|---|---|---|
| Backend | Render | Free tier — uses HTTPS for email (no SMTP port issues) |
| Frontend | Netlify | Manual deploy via `npm run build` → drag `dist/` |

---

## 🤖 Agent Pipeline Overview

| Agent | Role | Model |
|---|---|---|
| Agent 1 | Idea Analysis & Market Research | llama-3.3-70b |
| Agent 2 | Execution Plan | llama-3.3-70b |
| Agent 3 | Technical Architecture | llama-3.3-70b |
| Agent 4 | Task Breakdown | llama-3.1-8b |
| Agent 5 | Asset Generation (deliverables) | llama-3.3-70b |

Each agent waits for user approval before the next one starts.

---

## 📄 License

SARA(Satwik,Abhishek,Ritik,Akash)
