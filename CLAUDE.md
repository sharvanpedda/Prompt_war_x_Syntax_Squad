# CLAUDE.md — AI Event Planner (Prompt War x Syntax Squad)

## Project Overview
**Hackathon:** 5-hour AI Event Planner (9:06 AM – 2:00 PM IST, 9 Dec 2026)
**Goal:** Build and deploy an AI Event Planner with three collaborating agents (Mastermind, Workhorse, Devil's Advocate)

## Requirements Summary
- **Input:** Event type, date, budget (₹), guest count
- **Output:** Schedule, budget allocation, checklist, risk review
- **Core:** Three-agent JSON collaboration with bounded retries
- **Deploy:** Render + public GitHub repo
- **Deadline:** 2:30 PM IST submission

## Architecture Decision (from Inspect & Plan phase)
- **Frontend:** React + Vite (fastest scaffold, good DX)
- **Backend:** Node.js/Express (single server, serves frontend + API)
- **Agents:** Three-role orchestration with structured JSON handoffs
- **AI Provider:** Anthropic via freellmapi (ANTHROPIC_AUTH_TOKEN available)
- **Deployment:** Render (Docker or Node service)
- **State:** In-memory for hackathon speed (no DB needed)

## Key Files to Create
```
├── package.json
├── server/
│   ├── index.js          # Express server + API routes
│   ├── agents/
│   │   ├── mastermind.js
│   │   ├── workhorse.js
│   │   ├── devil.js
│   │   └── orchestrator.js
│   └── utils/
│       └── ai-client.js
├── client/
│   ├── index.html
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   ├── components/
│   │   │   ├── EventForm.jsx
│   │   │   ├── ResultsWorkspace.jsx
│   │   │   ├── AgentTimeline.jsx
│   │   │   ├── ScheduleView.jsx
│   │   │   ├── BudgetView.jsx
│   │   │   ├── ChecklistView.jsx
│   │   │   └── RiskView.jsx
│   │   ├── hooks/
│   │   └── styles/
│   │       └── index.css
├── Dockerfile
├── render.yaml
├── README.md
└── docs/
    └── BUILD_STATUS.md
```

## Development Priority (5-Hour Protocol)
1. Problem understanding ✓
2. Working core application (backend + agents + basic frontend)
3. Backend + database (minimal - in-memory)
4. Required AI functionality (three-agent collaboration)
5. Exceptional visual presentation
6. Testing
7. Deployment (GitHub + Render)
8. Documentation

## Visual Standards (from global CLAUDE.md)
- Cinematic, immersive landing page
- High-quality interactions across entire app
- Sophisticated transitions
- Professional typography, spacing, hierarchy
- Iron Man nanotechnology theme transformation for light/dark
- No generic AI aesthetics, no unnecessary tags/badges/dividers

## Current Status
- [x] Workspace inspected (empty git repo)
- [x] AI provider confirmed (Anthropic via freellmapi)
- [x] GitHub CLI: NOT INSTALLED - need to install
- [x] Render CLI: NOT INSTALLED - need to install
- [x] Architecture decided
- [ ] Package.json + dependencies
- [ ] Backend server + agent orchestration
- [ ] Frontend scaffold + components
- [ ] Agent collaboration logic
- [ ] Results workspace UI
- [ ] Theme system (nanotech transition)
- [ ] Testing
- [ ] GitHub repo + Render deploy
- [ ] Documentation

## Important Commands
```bash
# Install GitHub CLI
winget install GitHub.cli

# Install Render CLI
npm install -g @render/cli

# GitHub auth (after install)
gh auth login

# Start dev server
npm run dev

# Build for production
npm run build
```

## Agent Orchestration Pattern
```
User Input → Mastermind (strategy) → Workhorse (execution) → Devil's Advocate (critique)
                ↓                        ↓                        ↓
           JSON output             JSON output              JSON output
                ↓                        ↓                        ↓
           Handoff to              Handoff to              Final output
           Workhorse               Devil                    to user
```

Each agent call: bounded retries (max 2), strict JSON schema, error handling.