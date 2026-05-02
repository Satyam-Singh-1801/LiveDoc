from django.urls import path, register_converter
import uuid
from . import views

app_name = "index"

urlpatterns = [
    path("", views.index, name="index"),
    path("about/", views.about, name="about"),
    path("services/", views.services, name="services"),

    # Auth
    path("register/", views.register, name="register"),
    path("login/", views.login_view, name="login"),
    path("logout/", views.logout_view, name="logout"),

    # Dashboards
    path("doctor/dashboard/", views.doctor_dashboard, name="doctor_dashboard"),
    path("patient/dashboard/", views.patient_dashboard, name="patient_dashboard"),

    # Slots
    path("slot/create/", views.create_slot, name="create_slot"),
    path("slot/book/<uuid:slot_id>/", views.book_slot, name="book_slot"),

    # Appointment Actions
    path("appointment/approve/<uuid:appointment_id>/", views.approve_appointment, name="approve_appointment"),
    path("appointment/reject/<uuid:appointment_id>/", views.reject_appointment, name="reject_appointment"),
    path("appointment/cancel/<uuid:appointment_id>/", views.cancel_appointment, name="cancel_appointment"),

    # Video Call / Chat
    path("chats/", views.chat_list, name="chat_list"),
    path("call/<uuid:appointment_id>/", views.go_to_call, name="go_to_call"),
    path("consult/<str:room_name>/", views.consult_room, name="consult_room"),

    # Prescription
    path("prescription/save/<uuid:appointment_id>/", views.save_prescription, name="save_prescription"),

    # Profile
    path("profile/", views.profile, name="profile"),
    path("profile/update/", views.profile_update, name="profile_update"),

    # Search
    path("search/", views.search_doctors, name="search_doctor"),
]
