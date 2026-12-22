# ClassRescue

> Rescue your timetable. Instantly.

Self-contained college timetable disruption recovery and clash-free rescheduling web application built for the Computer Engineering Department, **JSPM's RSCOE, Pune**.

## Architecture

```
Next.js Frontend (Standalone App Router)
  ├── Local Deterministic NLP Parser (src/lib/local-parser.ts)
  ├── Timetable Resolution Engine (src/lib/resolution-engine.ts)
  ├── Independent Clash Validators (src/lib/validator.ts)
  ├── Health Check Endpoint (GET /api/health)
  └── Docker Multi-Stage Container → Google Cloud Run (PORT=8080)
```

- **Zero external AI APIs**: Both natural-language disruption parsing and clash-free rescheduling run completely inside the container.
- **No database required**: Runs cleanly in Cloud Run stateless containers using local React state.
- **Standalone Next.js build**: Configured with `output: 'standalone'` for minimal Docker runtime images.

## Key Features

- **Real-time Timetable State**: Updates dynamically across sequential disruptions without resetting prior fixes.
- **Local NLP Parser (`POST /api/analyse-disruption`)**: Extracts resource, resource type (`faculty`, `classroom`, `laboratory`), time window, and affected classes into structured JSON. Never guesses missing information; returns a clarification prompt for ambiguous inputs.
- **Independent TypeScript Clash Validation**: Verifies every proposed change against:
  1. No faculty double-booking (`checkFacultyClashes`)
  2. No student class overlap (`checkClassClashes`)
  3. No room/laboratory double-booking (`checkRoomClashes`)
  4. Laboratory-only constraint (`isRoomTypeCompatible`)
- **Automated Student Notice Generator**: Drafts copy-ready notices immediately after each validated change.
- **Production Hardening**: Health-check endpoint (`GET /api/health`), server input validation, Next.js error boundary (`error.tsx`), 404 page (`not-found.tsx`), and non-root Docker runtime.

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production Build & Local Docker Verification

1. Build the Docker image:
   ```bash
   docker build -t classrescue:latest .
   ```

2. Run the container (Cloud Run defaults to `PORT=8080`):
   ```bash
   docker run --rm -p 8080:8080 -e PORT=8080 classrescue:latest
   ```

3. Verify the health endpoint:
   ```bash
   curl http://localhost:8080/api/health
   ```
   Expected response (`HTTP 200`):
   ```json
   {
     "status": "ok",
     "service": "classrescue",
     "engine": "local-nlp-and-scheduler",
     "externalAiApis": false,
     "uptimeSeconds": 4,
     "timestamp": "..."
   }
   ```

4. Open http://localhost:8080 and test both scenarios:
   - **Simulate Patil Sir Leave** (`"Patil sir is on leave after 11"`): reassigns `SY-B DSA (11–12)` to **Deshmukh** in **Room 302**.
   - **Simulate Lab 2 Failure** (`"Lab 2 PCs are down today"`): preserves **Deshmukh** for `SY-B DSA` and moves `SY-A DBMS Lab` to **12–1** in **Lab 1** under **Kulkarni**.

## Deploy to Google Cloud Run

### Prerequisites

- Google Cloud project with billing enabled
- [Google Cloud CLI (`gcloud`)](https://cloud.google.com/sdk/docs/install) installed and authenticated

### Option A: One-Command Deploy from Source (Recommended)

```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

gcloud services enable run.googleapis.com artifactregistry.googleapis.com cloudbuild.googleapis.com

gcloud run deploy classrescue \
  --source . \
  --region asia-south1 \
  --platform managed \
  --port 8080 \
  --allow-unauthenticated
```

No API keys or secrets are required. `gcloud` automatically builds using the included `Dockerfile` and starts the container listening on the injected `PORT` environment variable.

### Option B: Build & Push via Artifact Registry

```bash
export PROJECT_ID=YOUR_PROJECT_ID
export REGION=asia-south1
export REPO=classrescue-repo
export IMAGE="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO}/classrescue:latest"

# Create Artifact Registry repository (first time only)
gcloud artifacts repositories create "${REPO}" \
  --repository-format=docker \
  --location="${REGION}" \
  --description="ClassRescue container images"

# Configure Docker auth and push
gcloud auth configure-docker "${REGION}-docker.pkg.dev"
docker build -t "${IMAGE}" .
docker push "${IMAGE}"

# Deploy to Cloud Run
gcloud run deploy classrescue \
  --image "${IMAGE}" \
  --region "${REGION}" \
  --platform managed \
  --port 8080 \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 3 \
  --allow-unauthenticated
```

### Verify Live Deployment

After deployment, `gcloud` prints your service URL (e.g. `https://classrescue-xxxxx-el.a.run.app`). Check:

```bash
curl https://YOUR_SERVICE_URL/api/health
```

### Optional: Configure Cloud Run Startup/Liveness Probe

In Cloud Run settings (or YAML), configure HTTP probes targeting:
- **Path**: `/api/health`
- **Port**: `8080`
- **Initial delay**: `10s`

## API Endpoints

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/health` | `GET` | Cloud Run / Docker health-check probe (`200 OK`) |
| `/api/status` | `GET` | Reports local engine status (`externalAiApis: false`) |
| `/api/analyse-disruption` | `POST` | Runs the local NLP parser and returns structured disruption JSON |
