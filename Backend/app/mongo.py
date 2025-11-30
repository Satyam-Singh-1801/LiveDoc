import os
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson.objectid import ObjectId
from datetime import datetime

MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017')
MONGODB_DB = os.getenv('MONGODB_DB', 'careclinic')

client: AsyncIOMotorClient = None
db = None

def get_db():
    return db

async def connect():
    global client, db
    client = AsyncIOMotorClient(MONGODB_URI)
    db = client[MONGODB_DB]
    # ensure indexes/seed
    await seed_if_needed()

async def close():
    global client
    if client:
        client.close()

async def seed_if_needed():
    # If no doctors exist, seed sample data
    docs_count = await db.doctors.count_documents({})
    if docs_count == 0:
        d1 = {"name": "Dr. Anand Soni", "specialization": "General Physician", "department": "General Medicine", "fees": 0.0}
        d2 = {"name": "Dr. Kashyap", "specialization": "Skin • Derma", "department": "Dermatology", "fees": 250.0}
        d3 = {"name": "Dr. Priya Sharma", "specialization": "Pediatrics", "department": "Pediatrics", "fees": 300.0}
        res = await db.doctors.insert_many([d1, d2, d3])
        # create slots for some doctors
        slots = []
        # for d2
        slots.append({"doctor_id": res.inserted_ids[1], "start": "2025-11-20T09:00:00", "booked": False})
        slots.append({"doctor_id": res.inserted_ids[1], "start": "2025-11-20T11:30:00", "booked": False})
        # for d3
        slots.append({"doctor_id": res.inserted_ids[2], "start": "2025-11-21T10:00:00", "booked": False})
        await db.slots.insert_many(slots)

def doc_with_id(doc):
    if not doc:
        return None
    doc = dict(doc)
    _id = doc.pop('_id')
    doc['id'] = str(_id)
    # convert ObjectId fields
    if 'doctor_id' in doc and isinstance(doc.get('doctor_id'), ObjectId):
        doc['doctor_id'] = str(doc['doctor_id'])
    return doc
