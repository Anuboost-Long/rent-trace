from datetime import datetime

from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from reviews.models import ReviewRequest
from reviews.resources.information_message import InformationMessageResource
from reviews.resources.photo import EvidencePhotoResource
from reviews.resources.shared import (
    admin_decision,
    escalation,
    landlord_rejection,
    name_of,
    photos_of,
    place_of,
)


class CaseResource(serializers.ModelSerializer):
    report_id = serializers.IntegerField(source="parent_request_id")
    title = serializers.CharField(
        source="parent_request.current_submission.proposed_condition_version.title"
    )
    description = serializers.CharField(
        source="parent_request.current_submission.proposed_condition_version.condition_description",
        allow_null=True,
    )
    observed_at = serializers.DateTimeField(
        source="parent_request.current_submission.proposed_condition_version.observed_at"
    )
    unit_id = serializers.IntegerField(
        source="parent_request.target.condition_record.property_unit_id"
    )
    tenancy_id = serializers.IntegerField(
        source="parent_request.target.condition_record.tenancy_id"
    )
    place = serializers.SerializerMethodField()
    author = serializers.SerializerMethodField(help_text="The tenant who wrote the report.")
    landlord_rejection_reason = serializers.SerializerMethodField()
    photos = serializers.SerializerMethodField()
    escalated_by = serializers.SerializerMethodField()
    escalated_at = serializers.SerializerMethodField()
    escalation_reason = serializers.SerializerMethodField()
    admin_reason = serializers.SerializerMethodField(help_text="Null until an admin decides.")
    information_thread = serializers.SerializerMethodField(
        help_text="The admin's questions and the tenant's and landlord's answers, oldest first."
    )

    class Meta:
        model = ReviewRequest
        fields = [
            "id",
            "status",
            "report_id",
            "title",
            "description",
            "observed_at",
            "unit_id",
            "tenancy_id",
            "place",
            "author",
            "landlord_rejection_reason",
            "photos",
            "escalated_by",
            "escalated_at",
            "escalation_reason",
            "admin_reason",
            "information_thread",
            "completed_at",
        ]

    def get_place(self, case) -> str:
        return place_of(case.parent_request)

    def get_author(self, case) -> str:
        return name_of(case.parent_request.requested_by)

    def get_landlord_rejection_reason(self, case) -> str | None:
        rejection = landlord_rejection(case.parent_request)
        return rejection.reason if rejection else None

    @extend_schema_field(EvidencePhotoResource(many=True))
    def get_photos(self, case):
        return EvidencePhotoResource(photos_of(case.parent_request), many=True).data

    def get_escalated_by(self, case) -> str | None:
        row = escalation(case)
        return name_of(row.actor) if row else None

    def get_escalated_at(self, case) -> datetime | None:
        row = escalation(case)
        return row.created_at if row else None

    def get_escalation_reason(self, case) -> str | None:
        row = escalation(case)
        return row.reason if row else None

    @extend_schema_field(InformationMessageResource(many=True))
    def get_information_thread(self, case):
        trail = sorted(case.parent_request.information_trail, key=lambda row: row.sequence_no)
        return InformationMessageResource(
            [
                {
                    "kind": "QUESTION" if row.action == "REQUEST_INFORMATION" else "REPLY",
                    "by": name_of(row.on_behalf_of or row.actor),
                    "text": row.reason,
                    "at": row.created_at,
                }
                for row in trail
            ],
            many=True,
        ).data

    def get_admin_reason(self, case) -> str | None:
        decision = admin_decision(case)
        return decision.reason if decision else None
