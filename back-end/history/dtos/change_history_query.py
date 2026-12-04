from rest_framework import serializers

from history.models import ENTITY_FIELDS


class ChangeHistoryQueryDto(serializers.Serializer):
    entity = serializers.ChoiceField(choices=list(ENTITY_FIELDS), required=False)
    entity_id = serializers.IntegerField(required=False)

    def validate(self, attrs):
        if "entity_id" in attrs and "entity" not in attrs:
            raise serializers.ValidationError({"entity": "Say which kind of record entity_id is."})
        return attrs
