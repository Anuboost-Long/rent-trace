from rest_framework import serializers


class WeeklyFiguresResource(serializers.Serializer):
    """One number per week, oldest first; a series is null when the person may not see it."""

    week_starts = serializers.ListField(
        child=serializers.DateField(), help_text="The Monday that begins each week."
    )
    accounts = serializers.ListField(child=serializers.IntegerField(), allow_null=True)
    tenancies = serializers.ListField(child=serializers.IntegerField(), allow_null=True)
    issues = serializers.ListField(child=serializers.IntegerField(), allow_null=True)
    cases = serializers.ListField(child=serializers.IntegerField(), allow_null=True)
