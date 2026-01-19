# DreamScope

AI-driven dream analysis system with async queue processing, JWT authentication, and circuit breaker resilience.

## Features

- **User Authentication**: JWT-based auth with email/password
- **Dream Management**: CRUD operations for dream records
- **AI Analysis**: LLM-powered dream interpretation with emotions, insights, and recommendations
- **Queue System**: Priority queues for paid/free tiers using BullMQ
- **Image Generation**: Optional dream visualization (paid tier) with circuit breaker fallback
- **Caching**: Redis-based caching for analysis results
- **Metrics**: Prometheus metrics endpoint

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: NestJS
- **Database**: PostgreSQL with Prisma ORM
- **Queue**: BullMQ with Redis
- **Cache**: Redis
- **Observability**: Pino (logging), prom-client (metrics)
- **Resilience**: Opossum circuit breaker

## Prerequisites

- Node.js 18+
- pnpm 8+
- Docker and Docker Compose

## Quick Start

### 1. Clone and Install

```bash
cd dream-scope
pnpm install
```

### 2. Start Infrastructure

```bash
docker compose up -d
```

This starts PostgreSQL and Redis.

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env if needed (defaults work for local dev)
```

### 4. Run Database Migrations

```bash
pnpm db:generate
pnpm db:migrate
```

### 5. Start the Application

```bash
# Run both API and Worker
pnpm dev

# Or run separately:
pnpm dev:api     # API on http://localhost:3000
pnpm dev:worker  # Background worker
```

## API Endpoints

Base URL: `http://localhost:3000/api/v1`

### Authentication

- `POST /auth/signup` - Create account
- `POST /auth/login` - Get access token

### Dreams

- `GET /dreams` - List user's dreams
- `POST /dreams` - Create a dream
- `GET /dreams/:id` - Get dream by ID
- `PATCH /dreams/:id` - Update dream
- `DELETE /dreams/:id` - Delete dream

### Analysis

- `POST /dreams/:id/analyze` - Request dream analysis
- `GET /analysis/jobs/:jobId` - Check job status
- `GET /analysis/jobs/:jobId/result` - Get analysis result

### Health & Metrics

- `GET /healthz` - Health check
- `GET /metrics` - Prometheus metrics

## Sample Flow (curl)

### 1. Sign Up

```bash
curl -X POST http://localhost:3000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "secret123",
    "plan": "PAID"
  }'
```

Response:
```json
{"accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."}
```

### 2. Login (if needed later)

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "secret123"
  }'
```

### 3. Create a Dream

```bash
export TOKEN="your_access_token_here"

curl -X POST http://localhost:3000/api/v1/dreams \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Flying Over Mountains",
    "content": "I was flying over snow-capped mountains. The air was crisp and I felt completely free. Below me, I could see a winding river leading to a distant city. Suddenly I started to descend...",
    "tags": ["flying", "freedom", "nature"]
  }'
```

Response:
```json
{
  "id": "abc123-uuid",
  "title": "Flying Over Mountains",
  "content": "I was flying...",
  "tags": ["flying", "freedom", "nature"],
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

### 4. Request Analysis

```bash
export DREAM_ID="your_dream_id_here"

curl -X POST http://localhost:3000/api/v1/dreams/$DREAM_ID/analyze \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{"jobId": "job-uuid-here"}
```

### 5. Poll Job Status

```bash
export JOB_ID="your_job_id_here"

curl http://localhost:3000/api/v1/analysis/jobs/$JOB_ID \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{
  "jobId": "job-uuid",
  "status": "SUCCEEDED",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "startedAt": "2024-01-15T10:30:01.000Z",
  "finishedAt": "2024-01-15T10:30:02.000Z",
  "errorMessage": null
}
```

### 6. Fetch Analysis Result

```bash
curl http://localhost:3000/api/v1/analysis/jobs/$JOB_ID/result \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{
  "id": "result-uuid",
  "jobId": "job-uuid",
  "dreamId": "dream-uuid",
  "llmModel": "mock-provider-v1",
  "summary": "Your dream appears to be a meaningful exploration...",
  "emotions": [
    {"label": "serenity", "score": 0.75},
    {"label": "curiosity", "score": 0.6}
  ],
  "psychologicalInsights": [
    "This dream may reflect current life transitions...",
    "The imagery suggests your subconscious is processing..."
  ],
  "recommendations": [
    "Keep a dream journal by your bedside...",
    "Practice relaxation techniques before sleep..."
  ],
  "followUpQuestions": [
    "What emotions did you feel during the dream?",
    "Have you experienced similar dreams before?"
  ],
  "imageMode": "TEXT_ONLY",
  "imagePrompt": "A dreamlike surreal scene...",
  "imageUrl": null,
  "tokenUsage": {"promptTokens": 150, "completionTokens": 250, "totalTokens": 400},
  "costUsd": 0.001,
  "createdAt": "2024-01-15T10:30:02.000Z"
}
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT_API` | API server port | `3000` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/dreamscope` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `JWT_SECRET` | JWT signing secret | `dev_secret_change_me` |
| `LLM_PROVIDER` | LLM provider (`mock` or `openai_compat`) | `mock` |
| `LLM_BASE_URL` | OpenAI-compatible API base URL | `https://api.openai.com` |
| `LLM_API_KEY` | API key for LLM provider | - |
| `LLM_MODEL` | Model name | `gpt-4o-mini` |
| `IMAGE_API_BASE_URL` | Image generation API URL | - |
| `IMAGE_API_KEY` | Image API key | - |
| `WORKER_CONCURRENCY_PAID` | Paid queue worker concurrency | `10` |
| `WORKER_CONCURRENCY_FREE` | Free queue worker concurrency | `3` |

## Development

### Scripts

```bash
pnpm dev          # Run API + Worker in watch mode
pnpm dev:api      # Run only API
pnpm dev:worker   # Run only Worker
pnpm build        # Build all apps
pnpm db:generate  # Generate Prisma client
pnpm db:migrate   # Run database migrations
pnpm lint         # Run ESLint
pnpm format       # Run Prettier
pnpm test         # Run tests
```

### Using Real LLM

To use OpenAI or compatible API:

```bash
# In .env
LLM_PROVIDER=openai_compat
LLM_BASE_URL=https://api.openai.com
LLM_API_KEY=sk-your-key-here
LLM_MODEL=gpt-4o-mini
```

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client    │────▶│   API       │────▶│  PostgreSQL │
└─────────────┘     │  (NestJS)   │     └─────────────┘
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │    Redis    │
                    │ (Queue/Cache)│
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐     ┌─────────────┐
                    │   Worker    │────▶│  LLM API    │
                    │  (NestJS)   │     └─────────────┘
                    └─────────────┘
```

## License

MIT
