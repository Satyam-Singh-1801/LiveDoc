import os
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from .database import engine, init_db
from .models import Doctor, Slot, Booking, Transaction
from .schemas import BookingCreate
from dotenv import load_dotenv
from stream_chat import StreamChat

load_dotenv()

app = FastAPI(title="CareClinic Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event('startup')
def on_startup():
    init_db()

@app.get('/api/health')
def health():
    return {"status": "ok"}

@app.get('/api/doctors')
def list_doctors(q: str = '', department: str = ''):
    with Session(engine) as session:
        stmt = select(Doctor)
        doctors = session.exec(stmt).all()
        # simple filtering
        if q:
            doctors = [d for d in doctors if q.lower() in (d.name or '').lower() or q.lower() in (d.specialization or '').lower()]
        if department:
            doctors = [d for d in doctors if d.department == department]
        return doctors

@app.get('/api/doctors/{doctor_id}')
def get_doctor(doctor_id: int):
    with Session(engine) as session:
        doc = session.get(Doctor, doctor_id)
        if not doc:
            raise HTTPException(status_code=404, detail='Doctor not found')
        return doc

@app.post('/api/bookings')
def create_booking(payload: BookingCreate):
    with Session(engine) as session:
        slot = session.get(Slot, payload.slot_id)
        if not slot:
            raise HTTPException(status_code=404, detail='Slot not found')
        if slot.booked:
            raise HTTPException(status_code=400, detail='Slot already booked')
        booking = Booking(slot_id=slot.id, user_name=payload.user_name, user_email=payload.user_email)
        slot.booked = True
        session.add(booking)
        session.add(slot)
        session.commit()
        session.refresh(booking)
        return booking

@app.get('/api/appointments')
def list_appointments(doctor_id: int = None):
    with Session(engine) as session:
        stmt = select(Booking)
        bookings = session.exec(stmt).all()
        if doctor_id is not None:
            # join via slot
            bookings = [b for b in bookings if session.get(Slot, b.slot_id).doctor_id == doctor_id]
        return bookings

@app.post('/api/payments/simulate')
def simulate_payment(email: str, amount: float):
    # simple simulated transaction
    with Session(engine) as session:
        tx = Transaction(user_email=email, amount=amount, provider='simulated')
        session.add(tx)
        session.commit()
        session.refresh(tx)
        return {"status": "ok", "transaction": tx}

@app.post('/api/stream/token')
def stream_token(user_id: str, name: str = None):
    api_key = os.getenv('STREAM_API_KEY')
    api_secret = os.getenv('STREAM_API_SECRET')
    if not api_key or not api_secret:
        raise HTTPException(status_code=500, detail='Stream API key/secret not configured')
    client = StreamChat(api_key=api_key, api_secret=api_secret)
    # create or upsert user for chat/video identity
    user = {"id": user_id}
    if name:
        user['name'] = name
    client.upsert_user(user)
    token = client.create_token(user_id)
    return {"token": token, "api_key": api_key}
