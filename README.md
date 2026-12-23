# PulseLog

A full-stack MERN incident management and service-health tracking application built for the Frigga Cloud internship challenge. PulseLog lets teams register monitored services, log and filter incidents, attach timeline/post-mortem notes, and automatically synchronize service health statuses (`Operational`, `Degraded`, `Outage`) from active incidents.

## Features

- **Service Registry:** Create, list, filter, update, and delete monitored services with owner and optional health-check endpoint metadata.
- **Automatic Health Sync:** Recalculates parent service status whenever incidents are created, updated, or deleted (`Critical` active incident → `Outage`, `High` active incident → `Degraded`, otherwise `Operational`).
- **Incident Lifecycle & Filtering:** Filter incidents by status (`Open`, `Investigating`, `Resolved`), severity (`Low`, `Medium`, `High`, `Critical`), service, or title search query.
- **Timeline Notes & Resolution Tracking:** Append investigation notes to incidents and automatically record `resolvedAt` when an incident transitions to `Resolved`.
- **Centralized Error Handling:** Consistent `{ success, message }` JSON error responses covering `CastError` (malformed ObjectIds), `ValidationError`, duplicate keys (`11000`), and `404` routes.

## Technologies Used

- **Backend:** Node.js, Express.js, Mongoose, `cors`, `dotenv`, `nodemon`
- **Frontend:** React (Vite), Axios, CSS Grid/Flexbox
- **Database:** MongoDB Atlas
- **Tooling & AI:** Git Bash, VS Code, Code0 VS Code extension

## Architecture

```text
pulselog/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB Atlas connection helper
│   │   ├── controllers/
│   │   │   ├── serviceController.js
│   │   │   └── incidentController.js # Includes syncServiceStatus()
│   │   ├── middleware/
│   │   │   └── errorHandler.js       # notFound + centralized errorHandler
│   │   ├── models/
│   │   │   ├── Service.js
│   │   │   └── Incident.js           # Embedded timeline notes + service ref
│   │   ├── routes/
│   │   │   ├── serviceRoutes.js
│   │   │   └── incidentRoutes.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.js             # Axios instance + error normalization
│   │   │   └── pulselog.js           # servicesApi & incidentsApi wrappers
│   │   ├── components/
│   │   │   ├── ServicePanel.jsx
│   │   │   ├── IncidentForm.jsx
│   │   │   └── IncidentDrawer.jsx
│   │   ├── pages/
│   │   │   └── Dashboard.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── dashboard.png
│   └── incident-detail.png
└── README.md

Data Flow
React components call typed wrappers in frontend/src/api/pulselog.js, which use the Axios client configured with VITE_API_URL.

Express routes under /api/services and /api/incidents delegate to controllers in backend/src/controllers/.

Incident mutations run syncServiceStatus(serviceId) against MongoDB Atlas so the dashboard reflects live service health after reloading.

Setup & Installation
1. Clone the Repository

git clone https://github.com/NazalAhmed/pulselog.git
cd pulselog

2. Backend Setup

cd backend
npm install
cp .env.example .env

Edit backend/.env with your MongoDB Atlas URI (including a database name such as /pulselog):

PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/pulselog?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173

3. Frontend Setup

cd ../frontend
npm install
cp .env.example .env

Ensure frontend/.env contains:

VITE_API_URL=http://localhost:5000/api

Running the Application
Run both services in separate terminals (Git Bash recommended on Windows):

Terminal 1 — Backend API (http://localhost:5000):

cd backend
npm run dev

Terminal 2 — Frontend Dev Server (http://localhost:5173):

cd frontend
npm run dev

Quick API Smoke Checks

curl -i http://localhost:5000/api/health
curl -i http://localhost:5000/api/incidents/not-a-valid-id

Screenshots

Dashboard overview: ./docs/dashboard.png
New incident logging: ./docs/logging.png

AI Development Experience (Code0)

Code0 was used inside VS Code as an implementation and debugging collaborator rather than a one-shot generator. Prompts were scoped to individual modules (error middleware, schema/sync logic, connection/CLI troubleshooting, and UI components), and every generated change was manually verified against Git Bash curl checks and browser flows in http://localhost:5173.

Specific Tasks Using Code0

Task 1: Express Error Middleware & Baseline Verification
How Code0 helped: Drafted notFound and errorHandler in backend/src/middleware/errorHandler.js to normalize Mongoose CastError, ValidationError, and duplicate key (11000) errors.

What I independently verified: Tested GET /api/health (200 OK), unknown routes (404), and GET /api/incidents/not-a-valid-id (400 Bad Request) via curl in Git Bash.

Final outcome: Standardized { success: false, message } error payloads without exposing stack traces.

Task 2: Mongoose Schemas & Automatic Service Status Sync
How Code0 helped: Structured the Service and Incident schemas (referencing Service via ObjectId and embedding notes) and drafted syncServiceStatus in incidentController.js.

What I independently verified: Created a service, logged a Critical incident, confirmed auto-transition to Outage, and resolved it to confirm resolvedAt and return to Operational.

Final outcome: Two-collection relational model with deterministic status recalculation.

Task 3: Debugging Atlas Network Access & Shell Quoting
How Code0 helped: Diagnosed Atlas cluster connection failures and JSON body parsing errors during early testing.

What I independently verified: Added the current IP under MongoDB Atlas Network Access, appended /pulselog to MONGO_URI, and standardized on Git Bash curl instead of PowerShell quote-escaped curl.exe.

Final outcome: Reliable local-to-Atlas connectivity and reproducible CLI tests.

Task 4: Frontend API Layer, Dashboard & Light-Mode Layout Fixes
How Code0 helped: Scaffolded client.js, pulselog.js, ServicePanel.jsx, IncidentForm.jsx, IncidentDrawer.jsx, and responsive grid rules in styles.css.

What I independently verified: Tested service/incident CRUD, filters, timeline notes, backend-down banner states, and cleared Vite default dark/centering styles that caused clipped headings and cramped drawer controls.

Final outcome: Clean light-mode dashboard synced with backend state.

Known Limitations
No authentication or RBAC: Endpoints are unauthenticated and intended for local/challenge evaluation.

Polling/refresh sync rather than WebSockets: UI updates trigger on mutations and filter changes rather than real-time push streams.

No automated background pinger: Service health syncs from incident state rather than periodic outbound HTTP checks to endpointUrl.

Manual Atlas IP allowlisting: Local development requires keeping the current IP (or temporary dev CIDR) allowed in MongoDB Atlas Network Access.