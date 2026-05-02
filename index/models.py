import uuid
from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


# -------------------------
# DOCTOR PROFILE
# -------------------------
class DoctorProfile(models.Model):
    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name="doctor_profile"
    )
    specialization = models.CharField(max_length=120, blank=True)
    qualifications = models.CharField(max_length=255, blank=True)
    clinic_address = models.TextField(blank=True)
    fees = models.DecimalField(max_digits=8, decimal_places=2, default=0)

    # NEW FIELD
    department = models.CharField(
        max_length=120, 
        default="General Physician", 
        help_text="Doctor department (e.g., Cardiologist, Dentist, Neurologist)"
    )

    def __str__(self):
        return f"Dr. {self.user.get_full_name() or self.user.username}"


# -------------------------
# PATIENT PROFILE
# -------------------------
class PatientProfile(models.Model):
    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name="patient_profile"
    )
    age = models.PositiveIntegerField(null=True, blank=True)
    blood_group = models.CharField(max_length=10, blank=True)
    medical_history = models.TextField(blank=True)

    def __str__(self):
        return f"{self.user.get_full_name() or self.user.username}"


# -------------------------
# SLOT MODEL
# -------------------------
class Slot(models.Model):
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    doctor = models.ForeignKey(User, on_delete=models.CASCADE, related_name="slots")
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    max_bookings = models.PositiveSmallIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("doctor", "date", "start_time")
        ordering = ("date", "start_time")

    def current_bookings(self):
        return self.appointments.exclude(status=Appointment.REJECTED).count()

    def is_available(self):
        return self.current_bookings() < self.max_bookings

    def __str__(self):
        return f"{self.doctor.username} | {self.date} {self.start_time}-{self.end_time}"


# -------------------------
# APPOINTMENT MODEL
# -------------------------
class Appointment(models.Model):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    COMPLETED = "completed"

    STATUS_CHOICES = (
        (PENDING, "Pending"),
        (APPROVED, "Approved"),
        (REJECTED, "Rejected"),
        (COMPLETED, "Completed"),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    slot = models.ForeignKey(Slot, on_delete=models.CASCADE, related_name="appointments")
    patient = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="patient_appointments"
    )
    doctor = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="doctor_appointments"
    )
    status = models.CharField(max_length=12, choices=STATUS_CHOICES, default=PENDING)
    room_name = models.CharField(max_length=128, blank=True, null=True, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ("-created_at",)

    def generate_room(self):
        if not self.room_name:
            self.room_name = f"room-{self.id.hex[:12]}"
            self.save(update_fields=["room_name"])
        return self.room_name

    def approve(self, approver_user):
        if self.slot.doctor_id != approver_user.id:
            raise PermissionError("Only the slot's doctor can approve")

        conflicts = Appointment.objects.filter(
            slot__doctor=self.slot.doctor,
            status=self.APPROVED,
            slot__date=self.slot.date
        ).exclude(id=self.id)

        for ap in conflicts:
            if not (self.slot.end_time <= ap.slot.start_time or
                    self.slot.start_time >= ap.slot.end_time):
                raise ValueError("Overlapping approved appointment exists")

        self.generate_room()
        self.status = self.APPROVED
        self.save()
        return self

    def reject(self, approver_user):
        if self.slot.doctor_id != approver_user.id:
            raise PermissionError("Only the slot's doctor can reject")

        self.status = self.REJECTED
        self.save()
        return self

    def complete(self):
        self.status = self.COMPLETED
        self.save()
        return self

    def __str__(self):
        return f"{self.patient.username} with {self.slot.doctor.username} [{self.status}]"


# -------------------------
# PRESCRIPTION MODEL
# -------------------------
class Prescription(models.Model):
    appointment = models.OneToOneField(
        Appointment, on_delete=models.CASCADE, related_name="prescription"
    )
    medicines = models.TextField(blank=True)
    notes = models.TextField(blank=True)
    prescription_file = models.FileField(upload_to="prescriptions/", blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Prescription for {self.appointment.id}"


# -------------------------
# CHAT MESSAGE MODEL
# -------------------------
class ChatMessage(models.Model):
    appointment = models.ForeignKey(
        Appointment, on_delete=models.CASCADE, related_name="chat_messages"
    )
    sender = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="sent_messages"
    )
    message = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("timestamp",)

    def __str__(self):
        return f"{self.sender.username} - {self.timestamp.strftime('%Y-%m-%d %H:%M:%S')}"
