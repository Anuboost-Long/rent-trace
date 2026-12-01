from rest_framework import serializers


class RentTimelineMonthResource(serializers.Serializer):
    month = serializers.CharField(help_text="The month as year-month, for example 2026-12.")
    rent = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        help_text="The rent agreed for the month, from the tenancies that run in it.",
    )
    tenancies = serializers.IntegerField(help_text="How many tenancies run in the month.")
    is_forecast = serializers.BooleanField(help_text="True for months after the current one.")


class RentTimelineResource(serializers.Serializer):
    """The rent the landlord's tenancies agree to, month by month. It is agreed rent, not rent paid:
    RentTrace keeps no payment records."""

    months = RentTimelineMonthResource(many=True)
