import re

from rest_framework import serializers

from notifications.models import DevicePlatform

EXPO_TOKEN = re.compile(r"^(Expo|Exponent)PushToken\[[^\]]+\]$")


class DeviceDto(serializers.Serializer):
    token = serializers.CharField(
        max_length=255, help_text="The Expo push token, such as ExponentPushToken[xxxx]."
    )
    platform = serializers.ChoiceField(choices=DevicePlatform.choices)

    def validate_token(self, value):
        if not EXPO_TOKEN.match(value):
            raise serializers.ValidationError("Not an Expo push token.")
        return value


class DeviceTokenDto(serializers.Serializer):
    token = serializers.CharField(max_length=255)
