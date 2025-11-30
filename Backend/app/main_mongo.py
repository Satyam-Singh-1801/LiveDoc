import os
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from .mongo import connect, close, get_db, doc_with_id
from bson.objectid import ObjectId
from stream_chat import StreamChat
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timedelta
import jwt
from fastapi import Header
from passlib.context import CryptContext

load_dotenv()

app = FastAPI(title='CareClinic Backend (Mongo)')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:3000', 'http://localhost:5173', '*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


@app.on_event('startup')
async def startup_event():
    await connect()


@app.on_event('shutdown')
async def shutdown_event():
    await close()


@app.get('/api/health')
async def health():
    return {'status': 'ok'}


@app.get('/api/doctors')
async def list_doctors(q: str = '', department: str = ''):
    db = get_db()
    cursor = db.doctors.find({})
    docs = []
    async for d in cursor:
        docs.append(doc_with_id(d))
    # filter in memory (simple)
    if q:
        docs = [d for d in docs if q.lower() in (d.get('name','').lower() or '') or q.lower() in (d.get('specialization','').lower() or '')]
    if department:
        docs = [d for d in docs if d.get('department') == department]
    return docs


@app.get('/api/doctors/{doctor_id}')
async def get_doctor(doctor_id: str):
    db = get_db()
    doc = await db.doctors.find_one({'_id': ObjectId(doctor_id)})
    if not doc:
        raise HTTPException(status_code=404, detail='Doctor not found')
    return doc_with_id(doc)


class BookingCreate(BaseModel):
    slot_id: str
    user_name: Optional[str] = None
    user_email: Optional[str] = None


class PaymentCreate(BaseModel):
    email: str
    amount: float


# --- Auth and JWT helpers ---
JWT_SECRET = os.getenv('JWT_SECRET', 'devsecret')
JWT_ALGORITHM = os.getenv('JWT_ALGORITHM', 'HS256')
JWT_EXPIRE_DAYS = int(os.getenv('JWT_EXPIRE_DAYS', '7'))

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class UserCreate(BaseModel):
    name: str
    email: str
    password: str


class UserOut(BaseModel):
    id: str
    name: str
    email: str


class LoginData(BaseModel):
    email: str
    password: str


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(days=JWT_EXPIRE_DAYS))
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt


def get_token_from_header(authorization: Optional[str] = Header(None)):
    if not authorization:
        return None
    parts = authorization.split()
    if len(parts) == 2 and parts[0].lower() == 'bearer':
        return parts[1]
    return None


async def get_current_user_optional(token: Optional[str] = Depends(get_token_from_header)):
    if not token:
        return None
    db = get_db()
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get('user_id')
        if not user_id:
            return None
        user_doc = await db.users.find_one({'_id': ObjectId(user_id)})
        return doc_with_id(user_doc) if user_doc else None
    except Exception:
        return None


async def get_current_user(token: Optional[str] = Depends(get_token_from_header)):
    if not token:
        raise HTTPException(status_code=401, detail='Not authenticated')
    db = get_db()
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get('user_id')
        if not user_id:
            raise HTTPException(status_code=401, detail='Invalid token')
        user_doc = await db.users.find_one({'_id': ObjectId(user_id)})
        if not user_doc:
            raise HTTPException(status_code=401, detail='User not found')
        return doc_with_id(user_doc)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail='Token expired')
    except Exception:
        raise HTTPException(status_code=401, detail='Invalid token')


@app.post('/api/bookings')
async def create_booking(payload: BookingCreate, current_user: Optional[dict] = Depends(get_current_user_optional)):
    db = get_db()
    # allow either authenticated user or anonymous booking via payload
    slot = await db.slots.find_one({'_id': ObjectId(payload.slot_id)})
    if not slot:
        raise HTTPException(status_code=404, detail='Slot not found')
    if slot.get('booked'):
        raise HTTPException(status_code=400, detail='Slot already booked')
    user_name = payload.user_name
    user_email = payload.user_email
    if current_user:
        user_name = current_user.get('name')
        user_email = current_user.get('email')
    booking = {
        'slot_id': ObjectId(payload.slot_id),
        'user_name': user_name,
        'user_email': user_email,
        'created_at': datetime.utcnow(),
    }
    res = await db.bookings.insert_one(booking)
    await db.slots.update_one({'_id': ObjectId(payload.slot_id)}, {'$set': {'booked': True}})
    booking_doc = await db.bookings.find_one({'_id': res.inserted_id})
    b = doc_with_id(booking_doc)
    # convert slot_id
    if b and 'slot_id' in b and isinstance(b['slot_id'], str) is False:
        b['slot_id'] = str(booking_doc['slot_id'])
    return b



@app.get('/api/doctors/{doctor_id}/slots')
async def doctor_slots(doctor_id: str):
    db = get_db()
    try:
        cursor = db.slots.find({'doctor_id': ObjectId(doctor_id)})
    except Exception:
        # If doctor_id stored as string, fall back
        cursor = db.slots.find({'doctor_id': doctor_id})
    slots = []
    async for s in cursor:
        slots.append(doc_with_id(s))
    return slots


@app.get('/api/appointments')
async def list_appointments(doctor_id: Optional[str] = None):
    db = get_db()
    cursor = db.bookings.find({})
    bookings = []
    async for b in cursor:
        doc = doc_with_id(b)
        # include slot & doctor info for convenience
        slot = await db.slots.find_one({'_id': ObjectId(b['slot_id'])})
        if slot:
            doc['slot'] = doc_with_id(slot)
            doc['slot']['doctor_id'] = str(slot['doctor_id']) if isinstance(slot.get('doctor_id'), ObjectId) else slot.get('doctor_id')
            if doctor_id and doc['slot']['doctor_id'] != doctor_id:
                continue
        bookings.append(doc)
    return bookings


@app.post('/api/payments/simulate')
async def simulate_payment(payload: PaymentCreate):
    db = get_db()
    tx = {'user_email': payload.email, 'amount': float(payload.amount), 'provider': 'simulated', 'created_at': datetime.utcnow()}
    res = await db.transactions.insert_one(tx)
    tx_doc = await db.transactions.find_one({'_id': res.inserted_id})
    return doc_with_id(tx_doc)


@app.post('/api/auth/register')
async def register(user: UserCreate):
    db = get_db()
    existing = await db.users.find_one({'email': user.email})
    if existing:
        raise HTTPException(status_code=400, detail='Email already registered')
    hashed = pwd_context.hash(user.password)
    doc = {'name': user.name, 'email': user.email, 'password': hashed, 'created_at': datetime.utcnow()}
    res = await db.users.insert_one(doc)
    user_doc = await db.users.find_one({'_id': res.inserted_id})
    out = doc_with_id(user_doc)
    # remove password if present
    out.pop('password', None)
    return out


@app.post('/api/auth/login')
async def login(data: LoginData):
    db = get_db()
    user = await db.users.find_one({'email': data.email})
    if not user:
        raise HTTPException(status_code=400, detail='Invalid credentials')
    if not pwd_context.verify(data.password, user.get('password','')):
        raise HTTPException(status_code=400, detail='Invalid credentials')
    token = create_access_token({'user_id': str(user['_id'])})
    return {'token': token, 'user': {'id': str(user['_id']), 'name': user.get('name'), 'email': user.get('email')}}


@app.get('/api/me')
async def me(current_user: dict = Depends(get_current_user)):
    return current_user


@app.post('/api/stream/token')
async def stream_token(user_id: str, name: Optional[str] = None):
    api_key = os.getenv('STREAM_API_KEY')
    api_secret = os.getenv('STREAM_API_SECRET')
    if not api_key or not api_secret:
        raise HTTPException(status_code=500, detail='Stream API key/secret not configured')
    client = StreamChat(api_key=api_key, api_secret=api_secret)
    user = {'id': user_id}
    if name:
        user['name'] = name
    client.upsert_user(user)
    token = client.create_token(user_id)
    return {'token': token, 'api_key': api_key}
