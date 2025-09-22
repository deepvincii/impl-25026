# NAMASTE EMR - Quick Start Guide

A comprehensive Electronic Medical Record microservice with AI-powered medical coding and terminology translation.

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)

### Docker Setup (Recommended)

#### Full Stack (Backend + Frontend)
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

#### API Only
```bash
# Start API only
docker-compose -f docker-compose.api-only.yml up -d

# View logs
docker-compose -f docker-compose.api-only.yml logs -f

# Stop services
docker-compose -f docker-compose.api-only.yml down
```

### Access Points
- **Backend API**: http://localhost:3001
- **Frontend**: http://localhost:3000 (full stack only)
- **Database**: localhost:5432

## Development

### Local Development
```bash
# Install dependencies
pnpm install
cd demo-emr-vendor && pnpm install

# Run database migration
pnpm run migrate

# Start backend
pnpm start

# Start frontend (separate terminal)
cd demo-emr-vendor && pnpm dev
```

### Useful Commands
```bash
# Docker management
pnpm run docker:up          # Start full stack
pnpm run docker:down        # Stop full stack
pnpm run docker:api         # Start API only
pnpm run docker:clean       # Clean up everything

# Database
pnpm run migrate            # Run migrations
pnpm run seed               # Seed mock data

# Development
pnpm run dev                # Start with auto-reload
pnpm run watch              # Watch mode
```

## Features

- **AI-Powered Medical Coding**: Intelligent search and mapping of medical codes
- **Terminology Translation**: Multi-language medical terminology support
- **Patient Management**: Complete patient record management
- **FHIR Integration**: Standards-compliant healthcare data exchange
- **Real-time Statistics**: Live system metrics and analytics

## Configuration

### Environment Variables
| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `production` |
| `PORT` | Backend API port | `3001` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:password@postgres:5432/namaste_db?sslmode=disable` |

## API Endpoints

#### Core API
- `GET /` - Root endpoint
- `GET /api/status` - Health check
- `GET /api/test` - Test endpoint with database count

#### Patient Management
- `GET /api/patients` - List all patients
- `POST /api/patients` - Create new patient
- `DELETE /api/patients/:id` - Delete patient by ID

#### Problem Lists
- `GET /api/patients/:patientId/problems` - Get problems for specific patient
- `POST /api/patients/:patientId/problems` - Add problem to patient
- `DELETE /api/problems/:problemId` - Delete problem by ID

#### FHIR Operations
- `GET /fhir/ValueSet/$expansion` - Expand value set
- `POST /fhir/ConceptMap/$translate` - Translate concept
- `POST /fhir/ai-search` - AI-powered medical code search
- `POST /fhir/bundle` - Upload FHIR bundle (authenticated)

#### Bundle Management
- `GET /api/bundles` - List all bundles
- `GET /api/bundles/:id` - Get bundle by ID
- `GET /api/patients/:patientId/bundles` - Get bundles for specific patient
- `POST /api/bundles/upload` - Upload FHIR bundle

#### Consent Management
- `POST /api/fhir/Consent` - Create consent
- `GET /api/fhir/Consent/:id` - Get consent by ID

#### File Operations
- `POST /upload-csv` - Upload CSV file

#### Statistics & Monitoring
- `GET /api/stats/summary` - Get statistics summary
- `GET /audit-log` - View audit log

## Testing

```bash
# Test API health
curl http://localhost:3001/api/status

# Test frontend
curl http://localhost:3000

# Load testing
cd load-testing && ./test-local-api.sh
```

## Troubleshooting

### Common Issues
1. **Docker issues**: Run `pnpm run docker:clean` to reset everything
2. **Port conflicts**: Stop other services using ports 3000, 3001, or 5432
3. **Database connection**: Ensure PostgreSQL is running and accessible

### Getting Help
- Check logs: `docker-compose logs -f`
- Verify services: `docker-compose ps`
- Test API: `curl http://localhost:3001/api/status`

