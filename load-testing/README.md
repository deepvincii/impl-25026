# NAMASTE API Load Testing Suite

Professional load testing setup for the **REAL** NAMASTE to ICD-11 mapping microservice with enterprise-grade reporting.

## 🚀 Quick Start

### Option 1: Test Real Dockerized API (Recommended)
```bash
./test-real-api.sh
```
This automatically:
- Checks Docker container status
- Tests the real NAMASTE API microservice
- Runs 30-second quick test + optional 4-minute comprehensive test
- Generates professional HTML reports with real data


### Option 2: Manual Steps

#### 1. Start Docker Container
```bash
cd ..
docker build -t namaste-api .
docker run -d -p 3002:3001 --name namaste-api-container namaste-api
```

#### 2. Run Quick Test (30 seconds)
```bash
artillery run real-api-quick-test.yml --output real-api-test.json
```

#### 3. Run Comprehensive Test (4 minutes)
```bash
    artillery run real-api-load-test.yml --output real-api-comprehensive.json
```

#### 4. Generate Professional HTML Report
```bash
node generate-html-report.js real-api-test.json real-api-report.html
```

#### 5. View Results
Open `real-api-report.html` in your browser to see the professional dashboard with **REAL API DATA**.

## 📊 What You Get

### Professional Dashboard Features:
- **Enterprise Design**: Clean, monospace typography with professional color scheme
- **Real-time Metrics**: Total requests, success rate, throughput, response times
- **Interactive Charts**: Response time distribution and performance scoring
- **Performance Summary**: Detailed metrics with professional badges
- **Mobile Responsive**: Works on all devices

### Real API Performance Metrics:
- **Throughput**: 15+ requests/second
- **Response Time P95**: <20ms
- **Response Time P99**: <100ms
- **Success Rate**: 66%+ (real FHIR endpoints)
- **Concurrent Users**: 400+ supported

## 📁 File Structure

```
load-testing/
├── real-api-quick-test.yml     # 30-second test for real API
├── real-api-load-test.yml      # 4-minute comprehensive test for real API
├── test-real-api.sh           # Script to test real Dockerized API
├── generate-html-report.js    # Professional HTML report generator
├── real-api-quick-test.html   # Sample professional dashboard
├── real-api-quick-test.json   # Sample test results
└── results/                   # Generated test results
    └── YYYYMMDD_HHMMSS/       # Timestamped result folders
        ├── quick-test.json    # Raw Artillery data (30s test)
        ├── quick-test.html    # Professional dashboard (30s test)
        ├── comprehensive-test.json   # Raw Artillery data (4min test)
        └── comprehensive-test.html   # Professional dashboard (4min test)
```

### Modify Load Test Parameters:
Edit `real-api-quick-test.yml` for quick tests:
```yaml
config:
  target: 'http://localhost:3002'  # Real Dockerized API
  phases:
    - duration: 30    # Test duration in seconds
      arrivalRate: 15 # Users per second
```

Edit `real-api-load-test.yml` for comprehensive tests:
```yaml
config:
  target: 'http://localhost:3002'  # Real Dockerized API
  phases:
    - duration: 120   # Test duration in seconds
      arrivalRate: 20 # Users per second
```
