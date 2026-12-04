from rest_framework import serializers


class RentTimelineQueryDto(serializers.Serializer):
    months_back = serializers.IntegerField(
        required=False, min_value=0, max_value=24, default=11, help_text="Months before this one."
    )
    months_forward = serializers.IntegerField(
        required=False, min_value=0, max_value=12, default=3, help_text="Months after this one."
    )
