# NAMASTE EMR Microservice

A comprehensive Electronic Medical Record (EMR) microservice with AI-powered medical coding and terminology translation capabilities.

## Project Structure

```
├── api.js                          # Main API server
├── database.js                     # Database connection
├── config/                         # Configuration files
├── controllers/                     # API route handlers
├── models/                         # Data models
├── services/                       # Business logic services
├── middleware/                     # Express middleware
├── utils/                          # Utility functions
├── data/                          # Static data files
├── logs/                          # Application logs
├── scripts/                       # Utility scripts
│   ├── migration/                 # Database migration scripts
│   └── seed/                      # Data seeding scripts
├── docker/                        # Docker configuration files
├── docs/                          # Documentation
├── demo-emr-vendor/               # Frontend Next.js application
├── load-testing/                  # Performance testing
└── namaste-cli/                   # CLI tools
```

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)
- pnpm (for frontend development)

### Setup

1. Install postgres:15 instance on docker
   ```bash
   docker run --name my-postgres -e POSTGRES_PASSWORD=password -e POSTGRES_USER=postgres -e POSTGRES_DB=namaste_db -p 5432:5432 -d postgres
   ```
2. Run `pnpm migrate` to create a table and schema.
3. Run `pnpm seed` to generate a row of 500 mock patient data.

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

### Local Development

1. **Install dependencies:**
   ```bash
   pnpm install
   cd demo-emr-vendor && pnpm install
   ```

2. **Set up environment:**
   ```bash
   cp env.example .env
   # Edit .env with your database configuration
   ```

3. **Run database migration:**
   ```bash
   node scripts/migration/migrate.js
   ```

4. **Start backend:**
   ```bash
   node api.js
   ```

5. **Start frontend (in another terminal):**
   ```bash
   cd demo-emr-vendor
   pnpm dev
   ```

## UI Preview

| Dashboard | AI Coding & Search |
|---|---|
| ![Dashboard](assets/Screenshot%20from%202025-09-08%2017-39-30.png) | ![AI Coding & Search](assets/Screenshot%20from%202025-09-08%2017-39-35.png) |

| Terminology & Translation | FHIR Bundles |
|---|---|
| ![Terminology & Translation](assets/Screenshot%20from%202025-09-08%2017-39-41.png) | ![FHIR Bundles](assets/Screenshot%20from%202025-09-08%2017-39-47.png) |

| Audit & Statistics |
|---|
| ![Audit & Statistics](assets/Screenshot%20from%202025-09-08%2017-39-52.png) |

## Documentation

- [Quick Start Guide](docs/README.md) - Complete setup and usage instructions

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Backend API port | `3001` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:password@localhost:5432/namaste_db` |

### Database

The application uses PostgreSQL as the primary database. Database migrations are automatically run on startup when using Docker.

## Development

### API Endpoints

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

### Frontend

The frontend is a Next.js application located in `demo-emr-vendor/`. It provides a modern web interface for the EMR system.

## Testing

### Load Testing
```bash
cd load-testing
# Run load tests
./test-local-api.sh
```

### API Testing
```bash
# Test API health
curl http://localhost:3001/api/status

# Test frontend
curl http://localhost:3000
```

## Features

- **AI-Powered Medical Coding**: Intelligent search and mapping of medical codes
- **Terminology Translation**: Multi-language medical terminology support
- **Patient Management**: Complete patient record management
- **Problem List Management**: Medical problem tracking and coding
- **FHIR Integration**: Standards-compliant healthcare data exchange
- **Audit Logging**: Comprehensive activity tracking
- **Real-time Statistics**: Live system metrics and analytics

## Security

- Input validation and sanitization
- SQL injection prevention
- CORS configuration
- Audit logging for compliance
- Environment-based configuration

## Monitoring

- Health check endpoints
- Comprehensive logging
- Performance metrics
- Error tracking

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Check the documentation in the `docs/` directory
- Review the API endpoints and examples
- Check the logs for error details

## Updates

- **v1.0.0**: Initial release with core EMR functionality
- **v1.1.0**: Added AI-powered medical coding
- **v1.2.0**: Enhanced frontend with modern UI
- **v1.3.0**: Docker containerization and deployment improvements