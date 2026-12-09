# AI Event Planner - 5-Hour Hackathon Project

**Built for:** Prompt War x Syntax Squad 5-Hour Hackathon  
**Deadline:** December 9, 2026, 2:30 PM IST

An AI-driven event planning system with three collaborating agents that produces complete event plans including schedule, budget allocation, checklist, and risk review.

## Architecture

### Three-Agent Orchestration

```
User Input → Mastermind (strategy) → Workhorse (execution) → Devil's Advocate (critique)
               ↓                        ↓                        ↓
            JSON output             JSON output              JSON output
               ↓                        ↓                        ↓
           Handoff to              Handoff to              Final output
           Workhorse               Devil                    to user
```

### Components

| Component | Tech | Description |
|-----------|------|-------------|
| Frontend | React 18 + Vite + Framer Motion | Interactive event planner UI |
| Backend | Express.js | API server serving frontend + agent endpoints |
| AI Client | @sarvamai | Sarvam AI v2 Chat Completions API |
| Schema | Zod | Strict JSON validation for agent outputs |
| Deployment | Render | Production hosting |

## Features

- 🤖 **Three-Agent Collaboration**: Strategic planning, detailed execution, and risk review
- 📊 **Comprehensive Output**: Schedule, budget allocation, checklist, risk analysis
- ⚡ **Mock Mode**: Fully functional without API key for development/testing
- 🎨 **Nanotech Theme**: Iron Man-inspired theme transitions with particle effects
- 🧠 **Zod Validation**: Strict schema validation ensures data integrity

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Development

```bash
# Install dependencies
npm install

# Start dev server (mock mode enabled)
npm run dev

# API runs on port 4000, Vite on port 8080
# Open http://localhost:8080
```

### Production Build

```bash
npm run build
npm run preview
```

## API Endpoints

### POST /api/plan

Generate an event plan.

**Body:**
```json
{
  "eventType": "Wedding",
  "date": "2026-12-25",
  "budget": 500000,
  "guestCount": 150
}
```

**Response:**
```json
{
  "success": true,
  "input": { ... },
  "mastermind": { ... },
  "workhorse": { ... },
  "devil": { ... },
  "timeline": [ ... ],
  "totalTime": 1234
}
```

### GET /api/health

Health check endpoint.

## Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| `SARVAM_API_KEY` | Sarvam AI API key | (required for production) |
| `SARVAM_MODEL` | Model to use | `glm5.3-flash` |
| `USE_MOCK_AI` | Enable mock mode | `true` |
| `PORT` | Server port | `4000` |

## Deployment

Deployable on Render using the `render.yaml` configuration with `USE_MOCK_AI=true` for free tier compatibility.

**Deployment Status:**
- Dockerfile: Multi-stage Node.js build
- render.yaml: Configured for free tier with mock mode
- Environment: `PORT=4000`, `USE_MOCK_AI=true`, `NODE_ENV=production`

## Technology Stack

- React 18.3.1
- Vite 5.3.1
- Express 4.19.2
- Framer Motion 11.2.10
- Sarvam AI SDK 1.0.0
- Zod 3.23.8
- Tailwind CSS 3.4.0

## License

Built for educational and competition purposes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)