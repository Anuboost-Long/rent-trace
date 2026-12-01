from rest_framework import serializers

from notifications.models import PushDevice


class DeviceResource(serializers.ModelSerializer):
    class Meta:
        model = PushDevice
        fields = ["id", "platform", "last_seen_at"]
