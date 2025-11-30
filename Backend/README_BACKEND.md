Backend (FastAPI + MongoDB) — quick start

This backend provides API endpoints to support the React frontend. It uses FastAPI and Motor (async MongoDB client).

Prerequisites
- Python 3.11+ recommended
- MongoDB running locally or a MongoDB URI (Atlas)

1) Create a virtual environment and install dependencies

```powershell
cd Backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

2) Configure environment

Copy `.env.example` to `.env` and set values:

- `MONGODB_URI` — e.g. `mongodb://localhost:27017` or your Atlas connection string
- `MONGODB_DB` — database name (default: `careclinic`)
- `STREAM_API_KEY` and `STREAM_API_SECRET` — set these to enable Stream tokens for video/chat

3) Run the server (mongo-backed app)

```powershell
# from Backend folder
uvicorn app.main_mongo:app --reload --host 0.0.0.0 --port 8000
```

API endpoints (examples)
- GET `/api/health` — health check
- GET `/api/doctors` — list doctors (supports `q` and `department` query params)
- GET `/api/doctors/{doctor_id}` — get doctor details
- POST `/api/bookings` — create booking { slot_id, user_name, user_email }
- GET `/api/appointments` — list bookings
- POST `/api/payments/simulate?email=...&amount=...` — simulate a payment
- POST `/api/stream/token` — create a Stream token for user (body: `user_id`, optional `name`)

Frontend integration notes
- Base URL: `http://localhost:8000` (default). Update React fetch/axios calls to use this base.
- When calling `/api/stream/token`, pass `user_id` (a unique identifier for the user) and receive a Stream `token` + `api_key`. Use these on the client to initialize Stream SDKs for video/chat.

Next steps I can do for you
- Wire the React frontend to these endpoints (update fetch calls and handle responses). I can modify `finddoctor.jsx`, booking modal, dashboard, and payments to call the new backend.
- Implement authentication (JWT) to secure booking and payment endpoints.
- Integrate a production payment gateway (Stripe/Razorpay) with server-side integration and webhooks.
- Implement Stream Video example (client component + server-side room/session creation).

If you want me to wire the frontend now, say "Wire frontend to backend" and I will edit the React files to call these endpoints and add error handling/loading states.
