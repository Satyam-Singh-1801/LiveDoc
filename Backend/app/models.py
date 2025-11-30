from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List
from datetime import datetime

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    email: str

class Doctor(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    specialization: Optional[str] = None
    department: Optional[str] = None
    fees: float = 0.0
    slots: List['Slot'] = Relationship(back_populates='doctor')

class Slot(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    doctor_id: int = Field(foreign_key='doctor.id')
    start: str
    booked: bool = False
    booking: Optional['Booking'] = Relationship(back_populates='slot')
    doctor: Optional[Doctor] = Relationship(back_populates='slots')

class Booking(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    slot_id: Optional[int] = Field(default=None, foreign_key='slot.id')
    user_name: str
    user_email: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    slot: Optional[Slot] = Relationship(back_populates='booking')

class Transaction(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_email: str
    amount: float
    provider: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
