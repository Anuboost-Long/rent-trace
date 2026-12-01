import re

from rest_framework import serializers

# Values are recorded by our own services, but a key that looks secret is never shown.
SECRET_KEY = re.compile(r"password|secret|token|hash|code", re.IGNORECASE)


def without_secrets(values):
    if not isinstance(values, dict):
        return {}
    return {key: value for key, value in values.items() if not SECRET_KEY.search(key)}


class AuditEntryResource(serializers.Serializer):
    id = serializers.CharField(help_text="Source and row id, unique across both sources.")
    source = serializers.ChoiceField(choices=["ACCOUNT", "ROLE"])
    at = serializers.DateTimeField(source="created_at")
    actor_id = serializers.IntegerField(source="created_by_id", allow_null=True)
    actor_name = serializers.CharField(allow_null=True)
    target_id = serializers.IntegerField()
    target_name = serializers.CharField()
    target_detail = serializers.CharField(allow_null=True)
    action = serializers.CharField()
    reason = serializers.CharField()
    before_values = serializers.SerializerMethodField()
    after_values = serializers.SerializerMethodField()

    def to_representation(self, row):
        data = super().to_representation(row)
        data["id"] = f"{row['source'].lower()}-{row['id']}"
        return data

    def get_before_values(self, row) -> dict:
        return without_secrets(row["before_values"])

    def get_after_values(self, row) -> dict:
        return without_secrets(row["after_values"])


class AuditPageResource(serializers.Serializer):
    count = serializers.IntegerField()
    page = serializers.IntegerField()
    page_size = serializers.IntegerField()
    total_pages = serializers.IntegerField()
    results = AuditEntryResource(many=True)
