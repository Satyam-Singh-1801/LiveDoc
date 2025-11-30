from pydantic import BaseModel
from typing import Optional, List

class DoctorRead(BaseModel):
    id: int
    name: str
    specialization: Optional[str]
    department: Optional[str]
    fees: float

class SlotCreate(BaseModel):
    doctor_id: int
    start: str

class BookingCreate(BaseModel):
    slot_id: int
    user_name: str
    user_email: str

class BookingRead(BaseModel):
    id: int
    slot_id: int
    user_name: str
    user_email: str
