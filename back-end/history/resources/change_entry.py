from rest_framework import serializers

from history.models import ENTITY_FIELDS, BusinessChangeHistory


def _name(person) -> str | None:
    return f"{person.first_name} {person.last_name}" if person else None


class ChangeEntryResource(serializers.ModelSerializer):
    entity = serializers.SerializerMethodField(help_text="What kind of record changed.")
    entity_id = serializers.SerializerMethodField()
    entity_label = serializers.SerializerMethodField(help_text="A readable name for the record.")
    actor_name = serializers.SerializerMethodField()
    on_behalf_of_name = serializers.SerializerMethodField(
        help_text="Who a super admin acted for, or null."
    )

    class Meta:
        model = BusinessChangeHistory
        fields = [
            "id",
            "created_at",
            "entity",
            "entity_id",
            "entity_label",
            "action",
            "actor_name",
            "on_behalf_of_name",
            "reason",
            "before_values",
            "after_values",
            "request_id",
        ]

    def _kind(self, row):
        return next(
            (kind for kind, field in ENTITY_FIELDS.items() if getattr(row.target, field)),
            "record",
        )

    def get_entity(self, row) -> str:
        return self._kind(row)

    def get_entity_id(self, row) -> int | None:
        field = ENTITY_FIELDS.get(self._kind(row))
        return getattr(row.target, field) if field else None

    def get_entity_label(self, row) -> str:
        target = row.target
        match self._kind(row):
            case "property":
                return target.property.property_name or target.property.address_line_1
            case "unit":
                return target.property_unit.name
            case "tenancy":
                return target.tenancy.reference_no
            case "condition":
                version = target.condition_record.accepted_version
                return version.title if version else "Condition note"
            case "document":
                version = target.document.current_version
                return version.title if version else "Paper"
        return "Record"

    def get_actor_name(self, row) -> str | None:
        return _name(row.created_by)

    def get_on_behalf_of_name(self, row) -> str | None:
        return _name(row.on_behalf_of)
