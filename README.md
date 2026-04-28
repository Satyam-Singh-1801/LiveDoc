# Healthcare Application Project
This repository contains a comprehensive healthcare scheduling and consultation platform. It features a multi-service architecture utilizing both Django and FastAPI backends, along with React-based frontends.

Below is the step-by-step flow of the Core Django App to help you understand the working mechanism of each feature.

---

## 🌟 Complete Project Working Flow (Step-by-Step)

### Step 1: User Registration & Role Assignment
When a new user visits the platform, they must register as either a **Doctor** or a **Patient**. 
- **Under the hood**: The `register` view in `views.py` creates a core Django Auth `User`. Based on the selected role, it automatically creates a corresponding `DoctorProfile` or `PatientProfile` linked via a One-to-One relationship.

### Step 2: Login and Dashboard Routing
After registering, the user logs in using their credentials via the `login_view`.
- **Under the hood**: The `index` home view checks if the authenticated user has a `doctor_profile` or a `patient_profile` and automatically redirects them to their respective dashboards (`doctor_dashboard` or `patient_dashboard`).

### Step 3: Profile Setup (Making Profiles Bulletproof)
Users need to complete their profiles before fully utilizing the platform.
- **For Doctors**: Needs details like Specialization, Department, Qualifications, Clinic Address, and Fees.
- **For Patients**: Needs details like Age, Blood Group, and Medical History.
- **Under the hood**: Handled by the `profile_update` view. Empty or missing fields are safely handled to prevent database errors (like `IntegrityError` for missing data), falling back to existing values or safe defaults (like `0` for empty numerical 'fees').

### Step 4: Doctor Scheduling & Slot Creation
For patients to book an appointment, the Doctor must first create available time slots.
- **Flow**: Only an authenticated doctor can access this feature. The doctor specifies the `Date`, `Start Time`, `End Time`, and `Max Bookings`.
- **Under the hood**: The `create_slot` view saves a `Slot` object linked to the doctor.

### Step 5: Patient Search & Appointment Booking
A patient logs in and wants to consult a doctor.
- **Flow**: The patient navigates to the Patient Dashboard where they can search for doctors by Name, Department, or Specialization. They see upcoming available slots for the doctors.
- **Booking**: The patient clicks 'Book' on a slot.
- **Under the hood**: The `book_slot` view ensures the slot isn't already full. If available, it creates an `Appointment` object linking the Patient, Doctor, and Slot. The initial status of this Appointment is set to **Pending**.

### Step 6: Appointment Approval / Rejection (Doctor Side)
The Doctor sees the requested appointment on their dashboard under the "Pending" section.
- **Flow**: The doctor can either **Approve** or **Reject** the appointment.
- **Under the hood**: 
  - If approved, `approve_appointment` view validates that no other approved appointment clashes with this specific time block. The status changes to **Approved**, and a unique Video Call Room (`room_name` using UUID) is generated.
  - If rejected, `reject_appointment` is called, and the status changes to **Rejected**.

### Step 7: Video Consultation (Real-Time Call)
When the appointment time arrives, both the Patient and Doctor join a virtual consultation room.
- **Flow**: By clicking "Join Call", both are redirected to a unique room (e.g., `/consult/room-uuid/`).
- **Under the hood**: The Django template (`consult.html`) connects to a **Django Channels WebSocket** consumer (`ConsultConsumer`). This allows real-time signaling for WebRTC (video/audio functionality). Security is enforced so only the specific patient and doctor linked to that appointment can enter the room.

### Step 8: Prescription and Completion
After the video consultation, the Doctor writes a medical prescription for the patient.
- **Flow**: The doctor enters the medicines and notes in the platform.
- **Under the hood**: The `save_prescription` view is called. This creates a `Prescription` object linked directly to the `Appointment`. Finally, it updates the appointment status to **Completed**.

---

## Architecture & Tech Stack

### 1. Django Application (Core/Legacy Backend)
Located at the root of the project.
- **Framework**: Django 5.x + Django Channels (for WebSockets)
- **Database**: SQLite (`db.sqlite3` / `db2.sqlite3`)
- **Key Features**: 
  - Structure with traditional Django Templates (MVT).
  - WebSockets logic in `index/consumers.py`.
  - Core relational data models: `DoctorProfile`, `PatientProfile`, `Slot`, `Appointment`, `Prescription`.

### 2. FastAPI Backend
Located in the `Backend/` directory.
- **Framework**: FastAPI
- **Database**: MongoDB (async via Motor)
- **Key Features**:
  - Provides RESTful APIs (`/api/doctors`, `/api/bookings`, etc.) to serve the React frontends.
  - Integration with Stream SDK (`/api/stream/token`) for real-time video/chat capabilities.
  - Environment configured via `.env` file (`MONGODB_URI`, `STREAM_API_KEY`, etc.).

### 3. Frontends (React + Vite)
Located in `Frontend/` and `Admin/` directories.
- **Framework**: React 19 + Vite
- **Styling**: Tailwind CSS
- **Purpose**: Modern Single Page Applications consuming the FastAPI backend.
  - `Frontend/`: Main user-facing application for patients.
  - `Admin/`: Management dashboard intended for doctors or system administrators.

## Getting Started

### Running the Django Application
```powershell
# At the root directory
pip install -r requirements.txt
python manage.py runserver
```

### Running the FastAPI Backend
```powershell
cd Backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
# Check and copy .env.example to .env
# Set MONGODB_URI and Stream API credentials inside .env
uvicorn app.main_mongo:app --reload --host 0.0.0.0 --port 8000
```

### Running the React Frontends
For both the `Frontend` and `Admin` applications:
```powershell
cd Frontend # or cd Admin
npm install
npm run dev
```
