from typing import Literal

from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from documents.models import Document, DocumentFile, DocumentVersion
from reviews.models import ReviewDecisionType, ReviewStatus
from reviews.resources.information_message import InformationMessageResource
from reviews.resources.shared import information_thread_of
from reviews.services.shared.decisions import is_expired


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
            "an answer), ESCALATED (an admin was asked to decide), INFORMATION_REQUESTED (an admin asked \n"
            "a question and is waiting for an answer) or SUPERSEDED."
        )
    )
    flag_reason = serializers.SerializerMethodField()
    information_thread = serializers.SerializerMethodField(
        help_text="An admin's questions about this version and the answers, oldest first."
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
            "information_thread",
            "files",
        ]

    def get_uploaded_by_name(self, version) -> str:
        person = version.uploaded_by
        return f"{person.first_name} {person.last_name}"

    def get_confirmation(
        self, version
    ) -> (
        Literal[
            "WAITING",
            "CONFIRMED",
            "FLAGGED",
            "EXPIRED",
            "ESCALATED",
            "INFORMATION_REQUESTED",
            "SUPERSEDED",
        ]
        | None
    ):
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
            ReviewStatus.NEEDS_INFORMATION: "INFORMATION_REQUESTED",
        }.get(request.status, "SUPERSEDED")

    @extend_schema_field(InformationMessageResource(many=True))
    def get_information_thread(self, version):
        request = version.confirmation_request
        if request is None:
            return []
        return InformationMessageResource(information_thread_of(request), many=True).data

    def get_flag_reason(self, version) -> str | None:
        request = version.confirmation_request
        if request is None:
            return None
        flag = next(
            (d for d in request.decisions.all() if d.decision == ReviewDecisionType.REJECT), None
        )
        return flag.reason if flag else None


class DocumentResource(serializers.ModelSerializer):
    unit_id = serializers.IntegerField(source="property_unit_id")
    created_by_id = serializers.IntegerField(
        help_text="Who first uploaded it. Only that tenant can add versions to a tenant's paper."
    )
    versions = DocumentVersionResource(many=True)

    class Meta:
        model = Document
        fields = [
            "id",
            "document_type",
            "unit_id",
            "tenancy_id",
            "maintenance_issue_id",
            "created_by_id",
            "current_version_id",
            "versions",
        ]
