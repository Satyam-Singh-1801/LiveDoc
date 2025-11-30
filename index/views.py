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
    if request.user.is_authenticated:
        if hasattr(request.user, "doctor_profile"):
            return redirect("index:doctor_dashboard")
        elif hasattr(request.user, "patient_profile"):
            return redirect("index:patient_dashboard")
    return render(request, "index.html")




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

    slots = Slot.objects.filter(
        date__gte=timezone.localdate(),
        doctor__doctor_profile__in=doctors
    ).select_related("doctor")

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
        date = request.POST.get("date")
        start = request.POST.get("start_time")
        end = request.POST.get("end_time")
        maxb = request.POST.get("max_bookings", 1)

        slot = Slot(
            doctor=request.user,
            date=date,
            start_time=start,
            end_time=end,
            max_bookings=maxb,
        )

        try:
            slot.full_clean()
            slot.save()
            messages.success(request, "Slot created successfully.")
        except Exception as e:
            messages.error(request, f"Error creating slot: {e}")

    return redirect("index:doctor_dashboard")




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

    # Pass appointment to template
    return render(request, "consult.html", {
        "room_name": room_name,
        "appointment": ap,   # <-- This is the fix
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

        Prescription.objects.update_or_create(
            appointment=ap,
            defaults={"medicines": med, "notes": notes},
        )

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
        user.first_name = request.POST.get("first_name")
        user.last_name = request.POST.get("last_name")
        user.email = request.POST.get("email")
        user.save()

        # Doctor fields
        if doctor:
            doctor.specialization = request.POST.get("specialization")
            doctor.department = request.POST.get("department")
            doctor.qualifications = request.POST.get("qualifications")
            doctor.clinic_address = request.POST.get("clinic_address")
            doctor.fees = request.POST.get("fees")
            doctor.save()

        # Patient fields
        if patient:
            patient.age = request.POST.get("age")
            patient.blood_group = request.POST.get("blood_group")
            patient.medical_history = request.POST.get("medical_history")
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
        user.first_name = request.POST.get("first_name")
        user.last_name = request.POST.get("last_name")
        user.email = request.POST.get("email")
        user.save()

        # Doctor update
        if doctor:
            doctor.specialization = request.POST.get("specialization")
            doctor.department = request.POST.get("department")
            doctor.qualifications = request.POST.get("qualifications")
            doctor.clinic_address = request.POST.get("clinic_address")
            doctor.fees = request.POST.get("fees")
            doctor.save()

        # Patient update
        if patient:
            patient.age = request.POST.get("age")
            patient.blood_group = request.POST.get("blood_group")
            patient.medical_history = request.POST.get("medical_history")
            patient.save()

        messages.success(request, "Profile updated successfully.")
        return redirect("index:profile")

    return redirect("index:profile")
from django.db.models import Q


from django.utils import timezone
from django.db.models import Q

@login_required
def search_doctors(request):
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
