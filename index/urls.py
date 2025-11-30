from django.urls import path, register_converter
import uuid
from . import views

# Custom UUID converter
class UUIDConverter:
    regex = '[0-9a-fA-F-]{36}'
    def to_python(self, value):
        return uuid.UUID(value)
    def to_url(self, value):
        return str(value)

register_converter(UUIDConverter, 'uuid')


app_name = "index"

urlpatterns = [

 
    path("", views.index, name="index"),
    path("register/", views.register, name="register"),
    path("login/", views.login_view, name="login"),
    path("logout/", views.logout_view, name="logout"),


    path("doctor/dashboard/", views.doctor_dashboard, name="doctor_dashboard"),
    path("patient/dashboard/", views.patient_dashboard, name="patient_dashboard"),

  
    path("slot/create/", views.create_slot, name="create_slot"),

    
   path('slot/book/<uuid:slot_id>/', views.book_slot, name='book_slot'),

    
    path("appointment/approve/<uuid:appointment_id>/", views.approve_appointment, name="approve_appointment"),
    path("appointment/reject/<uuid:appointment_id>/", views.reject_appointment, name="reject_appointment"),

    
    
    path('call/<uuid:appointment_id>/', views.go_to_call, name='go_to_call'),
    path('consult/<str:room_name>/', views.consult_room, name='consult_room'),

   
    path("prescription/save/<uuid:appointment_id>/", views.save_prescription, name="save_prescription"),

 
    path("profile/", views.profile, name="profile"),
    path("profile/update/", views.profile_update, name="profile_update"),

    
    path("search/", views.search_doctors, name="search_doctor"),
]
