from django.contrib import admin
from .models import DoctorProfile, PatientProfile, Slot, Appointment, Prescription
from django.contrib.auth.models import User
@admin.register(DoctorProfile)
class DoctorProfileAdmin(admin.ModelAdmin):
    list_display = ("user","specialization","fees")
    search_fields = ("user__username","user__first_name","specialization")

@admin.register(PatientProfile)
class PatientProfileAdmin(admin.ModelAdmin):
    list_display = ("user","age","blood_group")
    search_fields = ("user__username","user__first_name")

@admin.register(Slot)
class SlotAdmin(admin.ModelAdmin):
    list_display = ("doctor", "date", "start_time", "end_time", "max_bookings")
    list_filter = ("doctor", "date")

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.filter(doctor__doctor_profile__isnull=False)

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "doctor":
            # ✅ Only users having a doctor_profile will appear in admin dropdown
            kwargs["queryset"] = User.objects.filter(doctor_profile__isnull=False)
        return super().formfield_for_foreignkey(db_field, request, **kwargs)

@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ("id","slot","doctor","patient","status","room_name","created_at")
    list_filter = ("status","created_at")

@admin.register(Prescription)
class PrescriptionAdmin(admin.ModelAdmin):
    list_display = ("appointment","created_at")
