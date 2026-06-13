# BountyBrain

AI-powered bug bounty recon and triage dashboard. BountyBrain takes a target URL, performs automated reconnaissance using best-in-class open source tools, and uses Claude AI to prioritize high-impact attack surfaces with actionable testing direction.

> **Disclaimer:** Users are responsible for ensuring they have explicit authorization to test any target. BountyBrain performs only passive and non-destructive reconnaissance by default.

## Features

- **Project Management** — Create, save, load, and export named engagements
- **Automated Recon Pipeline** — Subdomain enumeration, live host detection, port scanning, technology fingerprinting, endpoint discovery, and vulnerability scanning
- **Out-of-Scope Filtering** — Applied at every pipeline stage
- **HackerOne Integration** — Pull program scope, out-of-scope rules, and disclosed reports
- **AI-Assisted Triage** — Claude ranks the top attack surfaces by severity with suggested test cases, CWEs, and CVEs
- **CLI & Web Dashboard** — Full control from terminal or browser
- **Fully Containerized** — Single `docker-compose up` to run everything

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python, FastAPI |
| Frontend | Next.js, Tailwind CSS, Framer Motion |
| Database | SQLite |
| AI | Anthropic Claude (claude-sonnet-4-6) |
| Recon | subfinder, httpx, naabu, nuclei, katana |
| Container | Docker, Docker Compose |

## Quickstart

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose
- An [Anthropic API key](https://console.anthropic.com/) (for AI triage)
- (Optional) A [HackerOne API key](https://docs.hackerone.com/api/) for program integration

### Setup

```bash
# Clone the repository
git clone https://github.com/jdoty/bountybrain.git
cd bountybrain

# Configure environment
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# Start all services
docker-compose up --build
```

The dashboard will be available at [http://localhost:3000](http://localhost:3000) and the API at [http://localhost:8000](http://localhost:8000).

### CLI Usage

```bash
# Create a new project
bountybrain new my-target --target https://example.com --oos internal.example.com,staging.example.com

# List projects
bountybrain list

# Run recon pipeline
bountybrain run my-target

# Run AI analysis
bountybrain analyze my-target

# Export project
bountybrain export my-target
```

## HackerOne Setup

1. Generate an API token at [HackerOne API Settings](https://hackerone.com/settings/api_token/edit)
2. Add your credentials to `.env`:
   ```
   HACKERONE_API_USERNAME=your_username
   HACKERONE_API_TOKEN=your_token
   ```
3. Or configure via the Settings page in the dashboard

## Architecture

```
bountybrain/
├── backend/          # FastAPI application
│   ├── app/
│   │   ├── api/          # Route handlers
│   │   ├── models/       # Pydantic models
│   │   ├── services/     # Business logic
│   │   ├── recon/        # Recon tool wrappers
│   │   └── integrations/ # HackerOne, etc.
│   └── tests/
├── frontend/         # Next.js dashboard
│   └── src/
│       ├── app/          # Pages and layouts
│       └── lib/          # API client, utilities
├── cli/              # Command-line interface
├── docker/           # Dockerfiles
├── docker-compose.yml
└── .env.example
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes (for AI) | Anthropic API key for Claude |
| `HACKERONE_API_USERNAME` | No | HackerOne API username |
| `HACKERONE_API_TOKEN` | No | HackerOne API token |
| `BACKEND_HOST` | No | Backend bind host (default: 0.0.0.0) |
| `BACKEND_PORT` | No | Backend port (default: 8000) |
| `DATABASE_URL` | No | SQLite database path |
| `RECON_TIMEOUT` | No | Max recon pipeline duration in seconds |
| `RECON_MAX_CONCURRENT` | No | Max concurrent recon tasks |

## Security Considerations

- All recon is passive or non-destructive by default
- API keys are stored locally and never transmitted except to their respective APIs
- No hardcoded secrets — all credentials via environment variables
- Users must ensure they have authorization to test targets

## Contributing

Contributions are welcome! Please open an issue or pull request.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Commit your changes
4. Push to the branch and open a PR

## License

[MIT](LICENSE)
