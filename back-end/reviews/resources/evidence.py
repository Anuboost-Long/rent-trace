from datetime import datetime
from typing import Literal

from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from reviews.models import ReviewDecisionType, ReviewRequest, ReviewStatus
from reviews.resources.information_message import InformationMessageResource
from reviews.resources.photo import EvidencePhotoResource
from reviews.resources.shared import (
    admin_decision,
    escalation,
    landlord_rejection,
    name_of,
    photos_of,
)
from reviews.services.shared.decisions import is_expired


class EvidenceResource(serializers.ModelSerializer):
    status = serializers.SerializerMethodField(
        help_text="EXPIRED when it waited 14 days for an answer; the stored status is unchanged."
    )
    title = serializers.CharField(source="current_submission.proposed_condition_version.title")
    description = serializers.CharField(
        source="current_submission.proposed_condition_version.condition_description",
        allow_null=True,
    )
    observed_at = serializers.DateTimeField(
        source="current_submission.proposed_condition_version.observed_at"
    )
    record_id = serializers.IntegerField(
        source="target.condition_record_id",
        help_text="The condition record this report became, for asking to remove it.",
    )
    unit_id = serializers.IntegerField(source="target.condition_record.property_unit_id")
    tenancy_id = serializers.IntegerField(source="target.condition_record.tenancy_id")
    author = serializers.SerializerMethodField()
    rejection_reason = serializers.SerializerMethodField(
        help_text="Why the landlord rejected it, or null."
    )
    revision_no = serializers.IntegerField(source="current_submission.revision_no")
    information_request = serializers.SerializerMethodField(
        help_text="What the landlord last asked for, or null."
    )
    information_reply = serializers.SerializerMethodField(
        help_text="What the tenant answered to the landlord's question, or null."
    )
    information_thread = serializers.SerializerMethodField(
        help_text="Every question and answer so far, oldest first."
    )
    photos = serializers.SerializerMethodField()
    escalated_at = serializers.SerializerMethodField(
        help_text="When someone asked an admin to decide, or null."
    )
    admin_reason = serializers.SerializerMethodField(
        help_text="Why the admin approved or rejected it, or null until they decide."
    )

    class Meta:
        model = ReviewRequest
        fields = [
            "id",
            "record_id",
            "status",
            "title",
            "description",
            "observed_at",
            "unit_id",
            "tenancy_id",
            "author",
            "rejection_reason",
            "revision_no",
            "information_request",
            "information_reply",
            "information_thread",
            "photos",
            "escalated_at",
            "admin_reason",
            "submitted_at",
            "completed_at",
        ]

    def get_status(self, request) -> Literal[*ReviewStatus.values, "EXPIRED"]:
        return "EXPIRED" if is_expired(request) else request.status

    def _case(self, request):
        return next(iter(request.dispute_cases), None)

    def get_author(self, request) -> str:
        return name_of(request.requested_by)

    def get_rejection_reason(self, request) -> str | None:
        rejection = landlord_rejection(request)
        return rejection.reason if rejection else None

    @extend_schema_field(EvidencePhotoResource(many=True))
    def get_photos(self, request):
        return EvidencePhotoResource(photos_of(request), many=True).data

    def get_information_request(self, request) -> str | None:
        asks = [
            d
            for d in request.decisions.all()
            if d.decision == ReviewDecisionType.REQUEST_INFORMATION
        ]
        return max(asks, key=lambda d: d.pk).reason if asks else None

    def get_information_reply(self, request) -> str | None:
        submission = request.current_submission
        return submission.reason if submission.revision_no > 1 else None

    @extend_schema_field(InformationMessageResource(many=True))
    def get_information_thread(self, request):
        return InformationMessageResource(
            [
                {
                    "kind": "QUESTION" if row.action == "REQUEST_INFORMATION" else "REPLY",
                    "by": name_of(row.on_behalf_of or row.actor),
                    "text": row.reason,
                    "at": row.created_at,
                }
                for row in sorted(request.information_trail, key=lambda row: row.sequence_no)
            ],
            many=True,
        ).data

    def get_escalated_at(self, request) -> datetime | None:
        row = escalation(self._case(request))
        return row.created_at if row else None

    def get_admin_reason(self, request) -> str | None:
        case = self._case(request)
        decision = admin_decision(case) if case else None
        return decision.reason if decision else None
