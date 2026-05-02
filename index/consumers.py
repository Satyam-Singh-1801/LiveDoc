# index/consumers.py
import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import Appointment, ChatMessage

class ConsultConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_name = self.scope['url_route']['kwargs']['room_name']
        self.group_name = f"consult_{self.room_name.replace('-', '_')}"

        self.user = self.scope["user"]
        if not self.user.is_authenticated:
            await self.close(code=4001)
            return

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive(self, text_data):
        data = json.loads(text_data)
        
        # Check if this is a chat message
        if data.get("kind") == "chat":
            # Save the message to DB asynchronously
            await self.save_chat_message(self.room_name, self.user, data.get("text"))
            # For chat messages, we broadcast to everyone so the receiver sees it
            await self.channel_layer.group_send(self.group_name, {
                "type": "signal.message",
                "message": data,
                "sender_channel_name": self.channel_name
            })
        else:
            # Add sender_channel_name to exclude sender in signal_message for WebRTC
            await self.channel_layer.group_send(self.group_name, {
                "type": "signal.message",
                "message": data,
                "sender_channel_name": self.channel_name
            })

    async def signal_message(self, event):
        message = event["message"]
        # For chat, we exclude sender too because we will append it locally on the client to avoid lag
        if self.channel_name != event.get("sender_channel_name"):
            await self.send(text_data=json.dumps(message))

    @database_sync_to_async
    def save_chat_message(self, room_name, user, text):
        try:
            appointment = Appointment.objects.get(room_name=room_name)
            ChatMessage.objects.create(
                appointment=appointment,
                sender=user,
                message=text
            )
        except Appointment.DoesNotExist:
            pass
