# SARA AI Backend (Groq + Node.js)

> **Autonomous Startup Execution Engine** — An AI-powered backend that takes a raw startup idea and transforms it into a structured **Idea Analysis Report** and **Execution Plan** using autonomous AI agents.

## Architecture

```
User Input → Gatekeeper (Llama 3.3 70B) → Agent 1: Idea Analysis (Kimi K2) → Agent 2: Planning (Kimi K2)
```

| Component | Model | Purpose |
|-----------|-------|---------|
| **Intent Router** | `llama-3.3-70b-versatile` | Ultra-fast intent classification (chat vs startup idea) |
| **Agent 1 & 2** | `moonshotai/kimi-k2-instruct-0905` | Deep reasoning for analysis, report generation, and planning |

All AI calls go through the **Groq API** for fast inference.

---

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```
Edit `.env` and add your **Groq API key** (get one at [console.groq.com](https://console.groq.com)):
```
GROQ_API_KEY=gsk_your_actual_key_here
PORT=3000
```

### 3. Start the Server
```bash
# Development (auto-restart on file changes)
npm run dev

# Production
npm start
```

Server will start at `http://localhost:3000`

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GROQ_API_KEY` | ✅ Yes | API key from [console.groq.com](https://console.groq.com) |
| `PORT` | No | Server port (default: `3000`) |

---

## API Documentation

### Health Check
```
GET /api/health
```
Returns server status. No body required.

---

### 1. `POST /api/chat` — Intent Gatekeeper
Classifies user input as a casual message or a startup idea.

**Request:**
```json
{
  "message": "I want to build a fast food stall startup"
}
```

**Response (Chat Intent):**
```json
{
  "success": true,
  "intent": "chat",
  "reply": "Hello! I'm SARA AI. Tell me your startup idea!"
}
```

**Response (Idea Intent):**
```json
{
  "success": true,
  "intent": "idea",
  "sessionId": "uuid-here",
  "agent1": {
    "status": "needs_info",
    "questions": ["Who is your target customer?", "What is your budget?", "Where will this operate?"]
  }
}
```

---

### 2. `POST /api/agent1/analyze` — Generate Idea Analysis Report
Submit answers to cross-questions and generate the report.

**Request:**
```json
{
  "sessionId": "uuid-here",
  "answers": ["College students aged 18-24", "50k INR budget", "Fixed stall near a college in Delhi"]
}
```

**Response:** `{ "success": true, "sessionId": "...", "report": "**Startup Type:** ..." }`

---

### 3. `POST /api/agent1/feedback` — Re-analyze Report
User provides feedback to regenerate the report.

**Request:**
```json
{
  "sessionId": "uuid-here",
  "feedback": "Change to cloud kitchen for Zomato instead of a stall"
}
```

---

### 4. `POST /api/agent1/approve` — Approve Report
Locks in the Agent 1 report and enables Agent 2.

**Request:**
```json
{
  "sessionId": "uuid-here"
}
```

---

### 5. `POST /api/agent2/plan` — Generate Execution Plan
Generates a step-by-step execution plan from the approved report.

**Request:**
```json
{
  "sessionId": "uuid-here"
}
```

**Response:** `{ "success": true, "sessionId": "...", "plan": "**Execution Roadmap:** ..." }`

---

### 6. `POST /api/agent2/feedback` — Re-plan
User provides feedback to regenerate the plan.

**Request:**
```json
{
  "sessionId": "uuid-here",
  "feedback": "Make the timeline 30 days instead of 14"
}
```

---

### 7. `POST /api/agent2/approve` — Approve Plan (Session Complete)
Marks the session as `COMPLETED`.

**Request:**
```json
{
  "sessionId": "uuid-here"
}
```

**Response:**
```json
{
  "success": true,
  "sessionId": "uuid-here",
  "status": "COMPLETED",
  "summary": {
    "idea": "...",
    "agent1Report": "... (Markdown)",
    "agent2Plan": "... (Markdown)"
  }
}
```

---

### Utility: `GET /api/session/:id` — Fetch Session Data
Retrieve full session data (for the web viewer or debugging).

```
GET /api/session/uuid-here
```

---

## Session Flow

```
User Input
  │
  ▼
POST /api/chat ──► Chat? → Return reply
  │                Idea? → Create session + ask questions
  ▼
POST /api/agent1/analyze ──► Generate Idea Analysis Report
  │
  ├─► POST /api/agent1/feedback (loop until satisfied)
  │
  ▼
POST /api/agent1/approve ──► Lock report
  │
  ▼
POST /api/agent2/plan ──► Generate Execution Plan
  │
  ├─► POST /api/agent2/feedback (loop until satisfied)
  │
  ▼
POST /api/agent2/approve ──► Session COMPLETED ✅
```

---

## Session Statuses

| Status | Meaning |
|--------|---------|
| `GATHERING_INFO` | Agent 1 asked cross-questions, waiting for answers |
| `ANALYSIS_READY` | Idea has enough detail, ready for report generation |
| `ANALYSIS_DONE` | Agent 1 report generated, awaiting user approval |
| `AGENT1_APPROVED` | Report approved, ready for Agent 2 |
| `PLANNING_DONE` | Agent 2 plan generated, awaiting user approval |
| `COMPLETED` | Both reports approved, session finished |

---

## Web Viewer

To view pretty-printed responses in the browser:
1. Start the server
2. Open `http://localhost:3000/viewer.html`
3. Paste a Session ID and click **View Response**

---

## Project Structure

```
AgentX/
├── server.js                    # Express entry point
├── package.json
├── .env / .env.example
├── config/
│   └── prompts.js               # All 4 system prompts
├── services/
│   ├── groqService.js           # ALL AI logic (6 functions)
│   └── sessionService.js        # File-based JSON session store
├── controllers/
│   ├── chatController.js        # Gatekeeper + session creation
│   ├── agent1Controller.js      # Analyze, feedback, approve
│   └── agent2Controller.js      # Plan, feedback, approve
├── routes/
│   ├── chatRoutes.js
│   ├── agent1Routes.js
│   └── agent2Routes.js
├── middleware/
│   └── errorHandler.js
├── public/
│   └── viewer.html              # Markdown response viewer
├── data/
│   └── sessions.json            # Auto-created persistent storage
└── test.js                      # End-to-end test script
```

---

## Agent 3 Handoff Note

> **For the team building Agent 3 (Architecture/Business Design Agent):**
>
> Agent 3 should consume the output from Agent 2. There are two ways to get this data:
>
> 1. **Via API:** Call `GET /api/session/:id` — the response contains `session.agent1Report` (Idea Analysis) and `session.agent2Plan` (Execution Plan) as Markdown strings.
>
> 2. **Via File:** Read `data/sessions.json` directly — each session is keyed by UUID and contains all fields including `agent1Report`, `agent2Plan`, `idea`, `status`, and `history`.
>
> The session status will be `COMPLETED` when both agents have finished. Agent 3 should only process sessions with this status.

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **AI Provider:** Groq API
- **Models:** Llama 3.3 70B (routing) + Kimi K2 Instruct (reasoning)
- **Storage:** File-based JSON (`data/sessions.json`)
