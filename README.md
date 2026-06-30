# Secure Dependency Management System (DMS)

A full-stack system to track software dependencies, identify known vulnerabilities using mock CVE data, and score packages by risk level.

**Stack:** Java 17 · Spring Boot 3 · PostgreSQL · React 18

---

## Project Structure

```
DMS/
├── backend/          # Spring Boot REST API
│   ├── pom.xml
│   └── src/main/java/com/dms/
│       ├── controller/   # REST endpoints
│       ├── service/      # Business logic + risk scoring
│       ├── model/        # JPA entities
│       ├── repository/   # Spring Data repos
│       ├── dto/          # Request / response objects
│       └── exception/    # 400 / 404 handling
├── frontend/         # React dashboard
│   └── src/
│       ├── pages/        # DashboardPage, DependenciesPage, etc.
│       ├── api.js        # Fetch layer
│       └── utils.js      # Risk helpers
└── database/
    └── schema.sql    # Tables + mock CVE seed data
```

---

## Database Schema

```sql
packages        -- stores unique package name+version records
projects        -- software projects being tracked
project_packages -- many-to-many join (project ↔ package)
vulnerabilities -- CVE records linked to packages
```

Normalized to **3NF** — package metadata is stored once; a JOIN gives all projects using a vulnerable package.

---

## REST API

| Method | Endpoint                    | Description                              | Status codes      |
|--------|-----------------------------|------------------------------------------|-------------------|
| POST   | `/api/dependencies`         | Upload a new dependency                  | 201, 400          |
| GET    | `/api/dependencies`         | List all packages (paginated)            | 200               |
| GET    | `/api/dependencies/{id}`    | Single package + risk score              | 200, 404          |
| GET    | `/api/vulnerabilities`      | All known CVEs (paginated)               | 200               |
| POST   | `/api/scan`                 | Trigger risk scan on a project           | 200, 404          |
| GET    | `/api/dashboard/summary`    | Aggregate stats for dashboard            | 200               |

All list endpoints support `?page=0&size=10` pagination.

---

## Risk Scoring Algorithm

Scores are 0–100 computed per package at query time:

| Factor | Points |
|--------|--------|
| Max CVSS ≥ 9.0 (Critical) | 80 base |
| Max CVSS 7.0–8.9 (High)   | 60 base |
| Max CVSS 4.0–6.9 (Medium) | 35 base |
| Max CVSS < 4.0 (Low)      | 15 base |
| Each additional CVE (+1)  | +5 (max +15) |
| Any CVE with no fix       | +10 penalty |

**Risk levels:** CRITICAL (80–100) · HIGH (60–79) · MEDIUM (35–59) · LOW (1–34) · SAFE (0)

---

## Setup

### 1. Database

```sql
createdb dms_db
psql dms_db < database/schema.sql
```

### 2. Backend

```bash
cd backend
# Edit src/main/resources/application.properties → set your DB password
mvn spring-boot:run
# API available at http://localhost:8080
```

### 3. Frontend

```bash
cd frontend
npm install
npm start
# Dashboard at http://localhost:3000
```

---

## Example API Calls

```bash
# Upload a dependency
curl -X POST http://localhost:8080/api/dependencies \
  -H "Content-Type: application/json" \
  -d '{"name":"log4j-core","version":"2.14.1","license":"Apache-2.0","ecosystem":"maven"}'

# List all dependencies (page 0)
curl http://localhost:8080/api/dependencies?page=0&size=10

# Run a scan on project ID 1
curl -X POST http://localhost:8080/api/scan \
  -H "Content-Type: application/json" \
  -d '{"projectId": 1}'

# Dashboard summary
curl http://localhost:8080/api/dashboard/summary
```
