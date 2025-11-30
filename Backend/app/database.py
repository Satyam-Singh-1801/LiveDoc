from sqlmodel import SQLModel, create_engine, Session
from .models import Doctor, Slot, User, Booking, Transaction
import os

DATABASE_URL = os.getenv('DATABASE_URL', 'sqlite:///./backend.db')

engine = create_engine(DATABASE_URL, echo=False, connect_args={"check_same_thread": False} if DATABASE_URL.startswith('sqlite') else {})

def init_db():
    SQLModel.metadata.create_all(engine)
    # seed sample data if no doctors exist
    with Session(engine) as session:
        count = session.exec(Doctor.select()).all()
        if not count:
            seed(session)

def seed(session: Session):
    # create sample doctors and slots
    d1 = Doctor(name='Dr. Anand Soni', specialization='General Physician', department='General Medicine', fees=0.0)
    d2 = Doctor(name='Dr. Kashyap', specialization='Skin • Derma', department='Dermatology', fees=250.0)
    d3 = Doctor(name='Dr. Priya Sharma', specialization='Pediatrics', department='Pediatrics', fees=300.0)
    session.add_all([d1, d2, d3])
    session.commit()

    # attach a few sample slots
    s1 = Slot(doctor_id=d2.id, start='2025-11-20T09:00:00')
    s2 = Slot(doctor_id=d2.id, start='2025-11-20T11:30:00')
    s3 = Slot(doctor_id=d3.id, start='2025-11-21T10:00:00')
    session.add_all([s1, s2, s3])
    session.commit()
