# Import FastAPI and Depends for creating APIs and dependency injection
from fastapi import FastAPI, Depends

# Import CORS middleware to allow frontend and backend communication
from fastapi.middleware.cors import CORSMiddleware
# Import Session to interact with the database
from sqlalchemy.orm import Session

# Import BaseModel for request validation
from pydantic import BaseModel

# Import Optional for optional fields
from typing import Optional

# Import datetime to get current date and time
from datetime import datetime

# Import database engine, Base class, and database dependency
from database import engine, get_db, Base
from twilio.rest import Client
from dotenv import load_dotenv
import os

load_dotenv()  # .env file load karo

def send_whatsapp_alert(to_number: str, message: str):
    try:
        client = Client(
            os.getenv("TWILIO_ACCOUNT_SID"),
            os.getenv("TWILIO_AUTH_TOKEN")
        )
        
        msg = client.messages.create(
            from_=os.getenv("TWILIO_WHATSAPP_FROM"),
            to=f"whatsapp:{to_number}",
            body=message
        )
        
        return {"success": True, "sid": msg.sid}
    except Exception as e:
        return {"success": False, "error": str(e)}

# Import all database models (tables)
import models



# Create all database tables if they don't exist
Base.metadata.create_all(bind=engine)


# ===========================
# Create FastAPI Application
# ===========================
app = FastAPI(
    title="Suraksha API",
    description="Women Safety App Backend",
    version="1.0.0"
)


# ===================================================
# Enable CORS
# This allows the frontend to communicate with backend
# ===================================================
app.add_middleware(
    CORSMiddleware,

    # Allow requests from all origins
    allow_origins=["*"],

    # Allow all HTTP methods (GET, POST, PUT, DELETE, etc.)
    allow_methods=["*"],

    # Allow all request headers
    allow_headers=["*"],
)


# ===================================================
# REQUEST MODELS
# Define the data expected from the frontend
# ===================================================

class SOSRequest(BaseModel):

    # Name of the user
    user_name: Optional[str] = "Unknown"

    # User's current latitude
    latitude: Optional[float] = None

    # User's current longitude
    longitude: Optional[float] = None


class ContactRequest(BaseModel):

    # Contact name
    name: str

    # Contact phone number
    phone: str


class ReportRequest(BaseModel):

    # Type of incident
    type: str

    # Optional incident description
    description: Optional[str] = ""

    # Optional incident location
    latitude: Optional[float] = None
    longitude: Optional[float] = None


# ===========================
# API ROUTES
# ===========================


# Home Route
# Used to check whether the API is running
@app.get("/")
def home():

    return {
        "message": "🛡️ Suraksha API Running!",
        "status": "active"
    }


# ===================================================
# Create a new SOS Alert
# Saves SOS information into the database
# ===================================================
@app.post("/api/sos")
def trigger_sos(request: SOSRequest, db: Session = Depends(get_db)):
    
    # Create a new SOS alert object with user details
    alert = models.SOSAlert(
        user_name=request.user_name,
        latitude=request.latitude,
        longitude=request.longitude,
        timestamp=datetime.now(),
        status="active"
    )
    
    # Add the alert to database session
    db.add(alert)
    
    # Save (commit) the alert permanently to database
    db.commit()
    
    # Refresh to get the auto-generated alert ID
    db.refresh(alert)
    
    # Generate Google Maps link using coordinates
    maps_link = f"https://maps.google.com/?q={request.latitude},{request.longitude}"
    
    # Prepare the emergency WhatsApp message
    message = f"""🚨 EMERGENCY ALERT!
    
{request.user_name} needs immediate help!
📍 Location: {maps_link}
⏰ Time: {datetime.now().strftime('%I:%M %p')}
Sent via Suraksha App 🛡️"""

    # Fetch all emergency contacts from database
    contacts = db.query(models.Contact).all()
    
    # List to store WhatsApp delivery results
    whatsapp_results = []
    
    # Loop through each contact and send WhatsApp alert
    for contact in contacts:
        result = send_whatsapp_alert(contact.phone, message)
        whatsapp_results.append({
            "name": contact.name,
            "phone": contact.phone,
            "sent": result["success"]  # True if message sent successfully
        })
    
    # Return success response with all details
    return {
        "success": True,
        "message": "🚨 SOS saved + WhatsApp sent!",
        "alert_id": alert.id,          # Unique ID of this alert
        "maps_link": maps_link,         # Google Maps link
        "whatsapp_sent_to": whatsapp_results,  # Delivery status per contact
        "timestamp": str(alert.timestamp)       # When SOS was triggered
    }

# ===================================================
# Get all SOS Alerts
# ===================================================
@app.get("/api/sos/all")
def get_all_sos(db: Session = Depends(get_db)):

    # Fetch all records from SOSAlert table
    alerts = db.query(models.SOSAlert).all()

    return {
        "alerts": alerts,
        "total": len(alerts)
    }


# ===================================================
# Add a New Emergency Contact
# ===================================================
@app.post("/api/contacts")
def add_contact(
        request: ContactRequest,
        db: Session = Depends(get_db)
):

    # Create contact object
    contact = models.Contact(
        name=request.name,
        phone=request.phone
    )

    # Add to session
    db.add(contact)

    # Save into database
    db.commit()

    # Refresh to get generated ID
    db.refresh(contact)

    return {
        "success": True,
        "message": f"✅ {request.name} added successfully!",
        "contact_id": contact.id
    }


# ===================================================
# Get All Contacts
# ===================================================
@app.get("/api/contacts")
def get_contacts(db: Session = Depends(get_db)):

    # Fetch all contacts
    contacts = db.query(models.Contact).all()

    return {
        "contacts": contacts,
        "total": len(contacts)
    }


# ===================================================
# Delete Contact by ID
# ===================================================
@app.delete("/api/contacts/{contact_id}")
def delete_contact(
        contact_id: int,
        db: Session = Depends(get_db)
):

    # Search contact by ID
    contact = db.query(models.Contact).filter(
        models.Contact.id == contact_id
    ).first()

    # Return error if contact doesn't exist
    if not contact:
        return {
            "success": False,
            "message": "Contact not found!"
        }

    # Delete contact
    db.delete(contact)

    # Save changes
    db.commit()

    return {
        "success": True,
        "message": "🗑️ Contact deleted successfully!"
    }


# ===================================================
# Submit an Incident Report
# ===================================================
@app.post("/api/report")
def submit_report(
        request: ReportRequest,
        db: Session = Depends(get_db)
):

    # Create IncidentReport object
    report = models.IncidentReport(

        type=request.type,
        description=request.description,
        latitude=request.latitude,
        longitude=request.longitude,

        # Save current time
        timestamp=datetime.now()
    )

    # Add report to session
    db.add(report)

    # Save into database
    db.commit()

    # Refresh object
    db.refresh(report)

    return {
        "success": True,
        "message": "✅ Report submitted successfully!",
        "report_id": report.id
    }


# ===================================================
# Get Latest 20 Incident Reports
# ===================================================
@app.get("/api/reports")
def get_reports(db: Session = Depends(get_db)):

    reports = (
        db.query(models.IncidentReport)

        # Sort by latest reports first
        .order_by(models.IncidentReport.timestamp.desc())

        # Return only the latest 20 reports
        .limit(20)

        .all()
    )

    return {
        "reports": reports,
        "total": len(reports)
    }


# ===================================================
# Calculate Safety Score Based on Current Time
# ===================================================
@app.get("/api/safety-score")
def get_safety_score():

    # Get current hour (0–23)
    hour = datetime.now().hour

    # Daytime
    if 6 <= hour < 18:

        score = 75
        message = "🟢 Safe - Daytime"

    # Evening
    elif 18 <= hour < 21:

        score = 55
        message = "🟡 Moderate - Stay Alert"

    # Night
    else:

        score = 35
        message = "🔴 Risky - Avoid Traveling Alone"

    # Return safety information
    return {
        "score": score,
        "message": message,
        "hour": hour
    }