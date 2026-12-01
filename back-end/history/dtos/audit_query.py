from rest_framework import serializers

AUDIT_SOURCES = ["ACCOUNT", "ROLE"]


class AuditQueryDto(serializers.Serializer):
    q = serializers.CharField(
        required=False, allow_blank=True, help_text="Person, role, action, reason or admin."
    )
    source = serializers.ChoiceField(
        choices=AUDIT_SOURCES,
        required=False,
        help_text="ACCOUNT for changes to people, ROLE for changes to roles. Empty: both.",
    )
    user_id = serializers.IntegerField(
        required=False, help_text="Only changes to this person (their change history)."
    )
