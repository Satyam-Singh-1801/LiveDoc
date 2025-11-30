# index/routing.py
from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r"ws/consult/(?P<room_name>[^/]+)/$", consumers.ConsultConsumer.as_asgi()),
]