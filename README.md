# 🛡️ Suraksha — Women Safety App

Suraksha is a personal safety web app designed to help users stay safe with quick-access emergency tools like SOS alerts, fake calls, journey tracking, follow detection, and community incident reporting.

> ⚠️ **Status:** Active development / prototype. See [Known Limitations](#known-limitations--roadmap) before relying on this for real emergencies.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🚨 **SOS Alert** | 5-second countdown, then sends location + alert to emergency contacts via WhatsApp (Twilio) and saves it to the database |
| 📞 **Fake Call** | Simulated incoming call with customizable caller name and delay, to help exit uncomfortable situations |
| 🎥 **Fake Video Call** | Simulated video call UI for the same purpose |
| 🗺️ **Safety Map** | Shows current location and nearby safe places (hospitals, police stations) using Leaflet + OpenStreetMap |
| 🚶 **Journey Tracker** | Set a destination and expected time; auto-triggers SOS if you don't mark yourself safe in time |
| ⏱️ **Check-in Timer** | Periodic "I am okay" check-ins; auto-triggers SOS on missed check-in |
| 🕵️ **Follow Detector** | Monitors movement patterns while walking and warns if something looks suspicious |
| 📊 **Community Reports** | Anonymous incident reporting (harassment, poor lighting, unsafe areas) visible to the community |
| 🔋 **Decoy Screen** | Disguises the app as a dead-battery screen while recording audio in the background |
| 👤 **Profile** | Stores name, blood group, and medical info for emergency responders |

---

## 🧱 Tech Stack

**Frontend:** HTML, CSS, Vanilla JavaScript, [Leaflet.js](https://leafletjs.com/) (maps), Web Speech API (fake call voice), MediaRecorder API (audio recording)

**Backend:** [FastAPI](https://fastapi.tiangolo.com/), SQLAlchemy (SQLite by default), [Twilio](https://www.twilio.com/) (WhatsApp alerts)

---

## 📁 Project Structure

```
suraksha-app/
├── frontend/
│   ├── index.html       # Main app UI (all screens)
│   ├── style.css        # Dark-themed mobile-first styling
│   └── script.js        # App logic, screen navigation, SOS/journey/timer logic
├── backend/
│   ├── main.py           # FastAPI app & API routes
│   ├── models.py         # SQLAlchemy database models
│   ├── database.py       # DB engine/session setup
│   ├── requirements.txt  # Python dependencies
│   └── .env.example      # Environment variable template
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env and add your Twilio credentials

uvicorn main:app --reload
```

Backend will run at `http://127.0.0.1:8000`. Visit `http://127.0.0.1:8000/docs` for interactive API docs.

### Frontend Setup

The frontend is plain HTML/CSS/JS — no build step needed.

```bash
cd frontend
# Open index.html directly, or serve it locally:
python -m http.server 5500
```

Then visit `http://127.0.0.1:5500`. Make sure the backend is running so SOS, contacts, and reports work.

> **Note:** The frontend currently points to `http://127.0.0.1:8000` for API calls. If you deploy the backend elsewhere, update `API_BASE` at the top of `script.js`.

---

## 🔑 Environment Variables (`backend/.env`)

| Variable | Description |
|---|---|
| `TWILIO_ACCOUNT_SID` | Your Twilio Account SID |
| `TWILIO_AUTH_TOKEN` | Your Twilio Auth Token |
| `TWILIO_WHATSAPP_FROM` | Twilio WhatsApp sender number (e.g. `whatsapp:+14155238886`) |
| `DATABASE_URL` | Database connection string (defaults to local SQLite) |

Never commit your real `.env` file — it's already excluded via `.gitignore`.

---

## 🐞 Known Limitations / Roadmap

This is an active prototype. A few things are intentionally simplified and worth knowing about:

- **Safety Score** is currently a time-of-day-based demo calculation, not derived from real crime/safety data.
- **Follow Detector** uses a simplified heuristic (not a validated following-detection algorithm) — treat it as a demo feature for now.
- **CORS** is currently wide open (`allow_origins=["*"]`) for local development. Restrict this before any public deployment.
- **Location precision**: reverse geocoding fetches street-level address via OpenStreetMap Nominatim — be mindful of Nominatim's usage policy if you scale this up.
- Contacts and community reports are now synced with the backend, with local storage used as an offline fallback.

Contributions and issues are welcome — this list is a good place to start if you want to help.

---

## 🙏 Disclaimer

This app is a safety-assistance tool, not a replacement for emergency services. In a real emergency, always contact local emergency services directly.
