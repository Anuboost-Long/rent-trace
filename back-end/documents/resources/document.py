from typing import Literal, TypedDict

from rest_framework import serializers

from documents.models import Document, DocumentFile, DocumentVersion
from reviews.models import ReviewDecisionType, ReviewStatus
from reviews.services.shared.decisions import is_expired

ADMIN_OUTCOMES = {"ADMIN_APPROVE": "CONFIRMED", "ADMIN_REJECT": "FLAG_UPHELD"}


class AdminDecision(TypedDict):
    outcome: Literal["CONFIRMED", "FLAG_UPHELD"]
    reason: str


class DocumentFileResource(serializers.ModelSerializer):
    id = serializers.IntegerField(source="file_id")
    name = serializers.CharField(source="file.original_name")
    mime_type = serializers.CharField(source="file.mime_type")
    size_bytes = serializers.IntegerField(source="file.size_bytes")

    class Meta:
        model = DocumentFile
        fields = ["id", "name", "mime_type", "size_bytes"]


class DocumentVersionResource(serializers.ModelSerializer):
    uploaded_by_name = serializers.SerializerMethodField()
    uploaded_at = serializers.DateTimeField(source="created_at")
    confirmation = serializers.SerializerMethodField(
        help_text=(
            "Null when no consent is needed; WAITING, CONFIRMED, FLAGGED, EXPIRED (14 days without "
            "an answer), ESCALATED (an admin was asked to decide) or SUPERSEDED."
        )
    )
    flag_reason = serializers.SerializerMethodField()
    admin_decision = serializers.SerializerMethodField(
        help_text=(
            "Set once an admin decided on this version: outcome CONFIRMED (the admin confirmed it) "
            "or FLAG_UPHELD (the flag stands), with the admin's reason."
        )
    )
    files = DocumentFileResource(many=True)

    class Meta:
        model = DocumentVersion
        fields = [
            "id",
            "version_no",
            "title",
            "description",
            "document_date",
            "uploaded_by_name",
            "uploaded_at",
            "confirmation",
            "flag_reason",
            "admin_decision",
            "files",
        ]

    def get_uploaded_by_name(self, version) -> str:
        person = version.uploaded_by
        return f"{person.first_name} {person.last_name}"

    def get_confirmation(
        self, version
    ) -> Literal["WAITING", "CONFIRMED", "FLAGGED", "EXPIRED", "ESCALATED", "SUPERSEDED"] | None:
        request = version.confirmation_request
        if request is None:
            return None
        if is_expired(request):
            return "EXPIRED"
        return {
            ReviewStatus.PENDING_REVIEW: "WAITING",
            ReviewStatus.APPROVED: "CONFIRMED",
            ReviewStatus.REJECTED: "FLAGGED",
            ReviewStatus.DISPUTED: "ESCALATED",
        }.get(request.status, "SUPERSEDED")

    def get_flag_reason(self, version) -> str | None:
        request = version.confirmation_request
        if request is None:
            return None
        flag = next(
            (d for d in request.decisions.all() if d.decision == ReviewDecisionType.REJECT), None
        )
        return flag.reason if flag else None

    def get_admin_decision(self, version) -> AdminDecision | None:
        request = version.confirmation_request
        if request is None:
            return None
        decided = [row for row in request.status_history.all() if row.action in ADMIN_OUTCOMES]
        if not decided:
            return None
        last = max(decided, key=lambda row: row.sequence_no)
        return {"outcome": ADMIN_OUTCOMES[last.action], "reason": last.reason}


class DocumentResource(serializers.ModelSerializer):
    unit_id = serializers.IntegerField(source="property_unit_id")
    versions = DocumentVersionResource(many=True)

    class Meta:
        model = Document
        fields = [
            "id",
            "document_type",
            "unit_id",
            "tenancy_id",
            "maintenance_issue_id",
            "current_version_id",
            "versions",
        ]
