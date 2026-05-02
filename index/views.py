# index/views.py
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import HttpResponseForbidden
from django.utils import timezone
from django.db.models import Q

from django.contrib.auth.models import User
from .models import DoctorProfile, PatientProfile, Slot, Appointment, Prescription




#Home
def index(request):
    return render(request, "index.html")

def about(request):
    return render(request, "about.html")


def services(request):
    return render(request, "services.html")

# Registration
def register(request):
    if request.method == "POST":
        username = request.POST.get("username", "").strip()
        password = request.POST.get("password")
        password2 = request.POST.get("password2")
        role = request.POST.get("role")
        email = request.POST.get("email", "")
        first_name = request.POST.get("first_name", "")
        last_name = request.POST.get("last_name", "")

        if password != password2:
            messages.error(request, "Passwords do not match.")
            return redirect("index:register")

        if User.objects.filter(username=username).exists():
            messages.error(request, "Username already exists.")
            return redirect("index:register")

        user = User.objects.create_user(
            username=username,
            password=password,
            email=email,
            first_name=first_name,
            last_name=last_name,
        )

        if role == "doctor":
            DoctorProfile.objects.create(user=user)  # department default handled
        else:
            PatientProfile.objects.create(user=user)

        messages.success(request, "Account created successfully. Please login.")
        return redirect("index:login")

    return render(request, "register.html")




# ✅ Login
def login_view(request):
    if request.method == "POST":
        username = request.POST.get("username", "").strip()
        password = request.POST.get("password")

        user = authenticate(request, username=username, password=password)
        if user:
            login(request, user)
            return redirect("index:index")
        messages.error(request, "Invalid username or password.")

    return render(request, "login.html")




# ✅ Logout
def logout_view(request):
    logout(request)
    messages.success(request, "Logged out successfully.")
    return redirect("index:login")




# ✅ Doctor Dashboard
@login_required
def doctor_dashboard(request):
    if not hasattr(request.user, "doctor_profile"):
        return HttpResponseForbidden("Only doctors allowed")

    doctor = request.user

    pending = Appointment.objects.filter(
        doctor=doctor, status=Appointment.PENDING
    ).select_related("patient", "slot")

    approved = Appointment.objects.filter(
        doctor=doctor, status=Appointment.APPROVED
    ).select_related("patient", "slot")

    slots = Slot.objects.filter(
        doctor=doctor, date__gte=timezone.localdate()
    ).order_by("date", "start_time")

    return render(
        request,
        "doctor_dashboard.html",
        {"pending": pending, "approved": approved, "slots": slots},
    )




# ✅ Patient Dashboard + Doctor Search
@login_required
def patient_dashboard(request):
    if not hasattr(request.user, "patient_profile"):
        return HttpResponseForbidden("Only patients allowed")

    query = request.GET.get("query", "")
    department = request.GET.get("department", "")

    doctors = DoctorProfile.objects.select_related("user")

    if query:
        doctors = doctors.filter(
            Q(user__first_name__icontains=query) |
            Q(user__last_name__icontains=query) |
            Q(specialization__icontains=query) |
            Q(department__icontains=query)
        )

    if department:
        doctors = doctors.filter(department__icontains=department)

    now_date = timezone.localdate()
    now_time = timezone.localtime().time()
    
    slots = Slot.objects.filter(
        doctor__doctor_profile__in=doctors
    ).filter(
        Q(date__gt=now_date) | Q(date=now_date, start_time__gte=now_time)
    ).select_related("doctor").order_by("date", "start_time")

    my_apps = Appointment.objects.filter(
        patient=request.user
    ).select_related("slot", "doctor")

    return render(
        request,
        "patient_dashboard.html",
        {
            "doctors": doctors,
            "slots": slots,
            "my_appointments": my_apps,
            "query": query,
            "department": department,
        },
    )




# ✅ Doctor Creates Slot
@login_required
def create_slot(request):
    if not hasattr(request.user, "doctor_profile"):
        return HttpResponseForbidden("Only doctors allowed")

    if request.method == "POST":
        mode = request.POST.get("mode", "single")
        date_str = request.POST.get("date")
        
        from datetime import datetime, timedelta
        
        try:
            slot_date = datetime.strptime(date_str, "%Y-%m-%d").date()
        except (ValueError, TypeError):
            messages.error(request, "Invalid date.")
            return render(request, "create_slot.html")

        now = timezone.localtime()
        if slot_date < now.date():
            messages.error(request, "Cannot create slots in the past.")
            return render(request, "create_slot.html")

        if mode == "single":
            start_str = request.POST.get("start_time")
            end_str = request.POST.get("end_time")
            maxb = int(request.POST.get("max_bookings", 1))

            try:
                start_time = datetime.strptime(start_str, "%H:%M").time()
                end_time = datetime.strptime(end_str, "%H:%M").time()
            except ValueError:
                messages.error(request, "Invalid time format.")
                return render(request, "create_slot.html")

            if end_time <= start_time:
                messages.error(request, "End time must be after start time.")
                return render(request, "create_slot.html")

            # Overlap check
            exists = Slot.objects.filter(
                doctor=request.user,
                date=slot_date,
                start_time__lt=end_time,
                end_time__gt=start_time
            ).exists()
            if exists:
                messages.error(request, "Slot overlaps with an existing one.")
                return render(request, "create_slot.html")

            Slot.objects.create(
                doctor=request.user,
                date=slot_date,
                start_time=start_time,
                end_time=end_time,
                max_bookings=maxb
            )
            messages.success(request, "Slot created successfully.")

        else:  # bulk mode
            start_str = request.POST.get("bulk_start")
            end_str = request.POST.get("bulk_end")
            duration = int(request.POST.get("duration", 30))
            maxb = int(request.POST.get("max_bookings", 1))

            try:
                current_dt = datetime.combine(slot_date, datetime.strptime(start_str, "%H:%M").time())
                end_dt = datetime.combine(slot_date, datetime.strptime(end_str, "%H:%M").time())
            except ValueError:
                messages.error(request, "Invalid time format.")
                return render(request, "create_slot.html")

            if end_dt <= current_dt:
                messages.error(request, "End time must be after start time.")
                return render(request, "create_slot.html")

            created_count = 0
            while current_dt + timedelta(minutes=duration) <= end_dt:
                next_dt = current_dt + timedelta(minutes=duration)
                
                # Overlap check for this sub-slot
                exists = Slot.objects.filter(
                    doctor=request.user,
                    date=slot_date,
                    start_time__lt=next_dt.time(),
                    end_time__gt=current_dt.time()
                ).exists()

                if not exists:
                    Slot.objects.create(
                        doctor=request.user,
                        date=slot_date,
                        start_time=current_dt.time(),
                        end_time=next_dt.time(),
                        max_bookings=maxb
                    )
                    created_count += 1
                
                current_dt = next_dt
            
            if created_count > 0:
                messages.success(request, f"Created {created_count} slots.")
            else:
                messages.warning(request, "No slots created (possibly due to overlaps).")

        return redirect("index:doctor_dashboard")

    return render(request, "create_slot.html")




# ✅ Patient Books Slot
# index/views.py

@login_required
def book_slot(request, slot_id):
    if not hasattr(request.user, "patient_profile"):
        return HttpResponseForbidden("Only patients allowed")

    # slot_id is now a UUID object
    slot = get_object_or_404(Slot, id=slot_id)

    if not slot.is_available():
        messages.error(request, "Slot is full.")
        return redirect("index:patient_dashboard")

    if Appointment.objects.filter(slot=slot, patient=request.user).exists():
        messages.warning(request, "Already requested.")
        return redirect("index:patient_dashboard")

    Appointment.objects.create(
        slot=slot,
        patient=request.user,
        doctor=slot.doctor,
    )

    messages.success(request, "Appointment request submitted.")
    return redirect("index:patient_dashboard")


# ✅ Approve Appointment
@login_required
def approve_appointment(request, appointment_id):
    ap = get_object_or_404(Appointment, id=appointment_id)

    if request.user != ap.doctor:
        return HttpResponseForbidden("Only doctor can approve")

    try:
        ap.approve(request.user)
        messages.success(request, "Appointment approved.")
    except Exception as e:
        messages.error(request, f"Error: {e}")

    return redirect("index:doctor_dashboard")




# ✅ Reject Appointment
@login_required
def reject_appointment(request, appointment_id):
    ap = get_object_or_404(Appointment, id=appointment_id)

    if request.user != ap.doctor:
        return HttpResponseForbidden("Only doctor can reject")

    ap.reject(request.user)
    messages.success(request, "Appointment rejected.")
    return redirect("index:doctor_dashboard")




@login_required
def chat_list(request):
    user = request.user
    
    # Fetch all approved or completed appointments for this user where they are either patient or doctor
    appointments = Appointment.objects.filter(
        Q(patient=user) | Q(doctor=user),
        status__in=[Appointment.APPROVED, Appointment.COMPLETED]
    ).select_related("patient", "doctor", "slot").order_by("-created_at")

    return render(request, "chat_list.html", {
        "appointments": appointments
    })

@login_required
def go_to_call(request, appointment_id):
    ap = get_object_or_404(Appointment, id=appointment_id)

    if request.user.id not in (ap.patient_id, ap.doctor_id):
        return HttpResponseForbidden("Not allowed")

    if ap.status != Appointment.APPROVED:
        return redirect("index:patient_dashboard")

    room = ap.generate_room()
    return redirect("index:consult_room", room_name=room)

@login_required
def consult_room(request, room_name):
    # Fetch appointment by room_name
    ap = get_object_or_404(Appointment, room_name=room_name)

    # Check user permission
    if request.user.id not in (ap.patient_id, ap.slot.doctor_id):
        return HttpResponseForbidden("Not allowed")

    # Fetch existing chat messages
    chat_messages = ap.chat_messages.select_related('sender').all()

    # Pass appointment and messages to template
    return render(request, "consult.html", {
        "room_name": room_name,
        "appointment": ap,
        "chat_messages": chat_messages,
    })


# ✅ Save Prescription
@login_required
def save_prescription(request, appointment_id):
    ap = get_object_or_404(Appointment, id=appointment_id)

    if request.user != ap.doctor:
        return HttpResponseForbidden("Only doctor allowed")

    if request.method == "POST":
        med = request.POST.get("medicines")
        notes = request.POST.get("notes")
        p_file = request.FILES.get("prescription_file")

        presc, created = Prescription.objects.update_or_create(
            appointment=ap,
            defaults={"medicines": med, "notes": notes},
        )
        if p_file:
            presc.prescription_file = p_file
            presc.save()

        ap.complete()
        messages.success(request, "Prescription saved. Appointment completed.")

    return redirect("index:doctor_dashboard")
@login_required
def profile(request):
    user = request.user
    doctor = None
    patient = None

    # Identify role
    if hasattr(user, "doctor_profile"):
        doctor = user.doctor_profile
    elif hasattr(user, "patient_profile"):
        patient = user.patient_profile

    if request.method == "POST":
        user.first_name = request.POST.get("first_name", user.first_name or "")
        user.last_name = request.POST.get("last_name", user.last_name or "")
        user.email = request.POST.get("email", user.email or "")
        user.save()

        # Doctor fields
        if doctor:
            doctor.specialization = request.POST.get("specialization", doctor.specialization or "")
            doctor.department = request.POST.get("department", doctor.department or "General Physician")
            doctor.qualifications = request.POST.get("qualifications", doctor.qualifications or "")
            doctor.clinic_address = request.POST.get("clinic_address", doctor.clinic_address or "")
            fees_val = request.POST.get("fees")
            if fees_val is not None:
                doctor.fees = float(fees_val) if str(fees_val).strip() else 0.0
            doctor.save()

        # Patient fields
        if patient:
            age_val = request.POST.get("age")
            if age_val is not None:
                patient.age = int(age_val) if str(age_val).strip() else None
            patient.blood_group = request.POST.get("blood_group", patient.blood_group or "")
            patient.medical_history = request.POST.get("medical_history", patient.medical_history or "")
            patient.save()

        messages.success(request, "Profile updated successfully.")
        return redirect("index:profile")

    return render(
        request,
        "profile.html",
        {
            "doctor": doctor,
            "patient": patient,
        },
    )
@login_required
def profile_update(request):
    user = request.user

    doctor = getattr(user, "doctor_profile", None)
    patient = getattr(user, "patient_profile", None)

    if request.method == "POST":
        # Common fields
        user.first_name = request.POST.get("first_name", user.first_name or "")
        user.last_name = request.POST.get("last_name", user.last_name or "")
        user.email = request.POST.get("email", user.email or "")
        user.save()

        # Doctor update
        if doctor:
            doctor.specialization = request.POST.get("specialization", doctor.specialization or "")
            doctor.department = request.POST.get("department", doctor.department or "General Physician")
            doctor.qualifications = request.POST.get("qualifications", doctor.qualifications or "")
            doctor.clinic_address = request.POST.get("clinic_address", doctor.clinic_address or "")
            fees_val = request.POST.get("fees")
            if fees_val is not None:
                doctor.fees = float(fees_val) if str(fees_val).strip() else 0.0
            doctor.save()

        # Patient update
        if patient:
            age_val = request.POST.get("age")
            if age_val is not None:
                patient.age = int(age_val) if str(age_val).strip() else None
            patient.blood_group = request.POST.get("blood_group", patient.blood_group or "")
            patient.medical_history = request.POST.get("medical_history", patient.medical_history or "")
            patient.save()

        messages.success(request, "Profile updated successfully.")
        return redirect("index:profile")

    return redirect("index:profile")
from django.db.models import Q


from django.utils import timezone
from django.db.models import Q

@login_required
def search_doctors(request):
    if hasattr(request.user, "doctor_profile"):
        messages.warning(request, "Doctors cannot book appointments. Redirecting to your dashboard.")
        return redirect("index:doctor_dashboard")

    query = request.GET.get("query", "")
    department = request.GET.get("department", "")

    doctors = DoctorProfile.objects.select_related("user")

    if query:
        doctors = doctors.filter(
            Q(user__first_name__icontains=query) |
            Q(user__last_name__icontains=query) |
            Q(specialization__icontains=query)
        )

    if department:
        doctors = doctors.filter(department__icontains=department)

    # Get upcoming slots for each doctor (via user)
    now = timezone.localdate()
    for doc in doctors:
        doc.upcoming_slots = Slot.objects.filter(
            doctor=doc.user,  # link to User
            date__gte=now
        ).order_by("date", "start_time")

    return render(request, "search_doctor.html", {
        "doctors": doctors,
        "query": query,
        "department": department,
    })

# ✅ Cancel Appointment (Patient)
@login_required
def cancel_appointment(request, appointment_id):
    if not hasattr(request.user, "patient_profile"):
        return HttpResponseForbidden("Only patients allowed")

    ap = get_object_or_404(Appointment, id=appointment_id, patient=request.user)

    if ap.status != "pending":
        messages.error(request, "Only pending appointments can be cancelled.")
        return redirect("index:patient_dashboard")

    ap.delete()
    messages.success(request, "Appointment cancelled successfully.")
    return redirect("index:patient_dashboard")
