# index/consumers.py
import json
from channels.generic.websocket import AsyncWebsocketConsumer

class ConsultConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_name = self.scope['url_route']['kwargs']['room_name']
        self.group_name = f"consult_{self.room_name.replace('-', '_')}"

        user = self.scope["user"]
        if not user.is_authenticated:
            await self.close(code=4001)
            return

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive(self, text_data):
        data = json.loads(text_data)
        # Add sender_channel_name to exclude sender in signal_message
        await self.channel_layer.group_send(self.group_name, {
            "type": "signal.message",
            "message": data,
            "sender_channel_name": self.channel_name
        })

    async def signal_message(self, event):
        # Only send to other participants
        if self.channel_name != event.get("sender_channel_name"):
            await self.send(text_data=json.dumps(event["message"]))
