from django.utils import timezone
from rest_framework.exceptions import NotFound

from documents.models import Document, DocumentVersion
from properties.services.shared.queries import current_owner_users
from reviews.models import ReviewDecisionType, ReviewerSide, ReviewKind, ReviewRequest, ReviewStatus
from reviews.services.shared import notices
from reviews.services.shared.decisions import (
    finish,
    record_decision,
    require_pending,
    was_already_decided,
)
from reviews.services.shared.history import record_change, record_transition
from tenancies.models import Tenancy
from tenancies.services.request_housemate import lock_my_tenancy
from tenancies.services.shared.transitions import current_tenants

NO_VERSION = "No document version waiting for your confirmation."


def _find_waiting(tenancy_id, version_id):
    version = (
        DocumentVersion.objects.filter(
            pk=version_id,
            document__tenancy_id=tenancy_id,
            document__deleted_at__isnull=True,
            confirmation_request__kind=ReviewKind.DOCUMENT_CONFIRMATION,
        )
        .select_related("document", "confirmation_request")
        .first()
    )
    if version is None:
        raise NotFound(NO_VERSION)
    request = (
        ReviewRequest.objects.select_for_update(of=("self",))
        .select_related("current_submission", "target")
        .get(pk=version.confirmation_request_id)
    )
    return version, request


def lock_tenancy_as_admin(version_id):
    """The tenancy a version belongs to and the tenant a super admin answers for."""
    owner = (
        DocumentVersion.objects.filter(pk=version_id, document__tenancy__isnull=False)
        .select_related("document")
        .first()
    )
    tenancy = (
        Tenancy.objects.live()
        .select_related("property_unit__property")
        .select_for_update(of=("self",))
        .filter(pk=owner.document.tenancy_id)
        .first()
        if owner
        else None
    )
    parties = current_tenants(tenancy) if tenancy else []
    if not parties:
        raise NotFound(NO_VERSION)
    primary = next((party for party in parties if party.is_primary), parties[0])
    return tenancy, primary.tenant


def answer_version(
    tenant, tenancy_id, version_id, *, idempotency_key, reason, confirm, as_admin=False
):
    """One current tenant of the tenancy confirms the version, or flags it with a reason.
    With as_admin, a super admin answers for the tenancy's primary tenant (tenancy_id is ignored)."""
    on_behalf_of = None
    if as_admin:
        tenancy, on_behalf_of = lock_tenancy_as_admin(version_id)
    else:
        tenancy = lock_my_tenancy(tenant, tenancy_id)
    version, request = _find_waiting(tenancy.pk, version_id)
    if not was_already_decided(request, idempotency_key):
        require_pending(request)
        _decide(tenant, on_behalf_of, tenancy, version, request, idempotency_key, reason, confirm)
    return Document.objects.with_versions().get(pk=version.document_id)


def _decide(tenant, on_behalf_of, tenancy, version, request, idempotency_key, reason, confirm):
    now = timezone.now()
    document = version.document
    kind = ReviewDecisionType.APPROVE if confirm else ReviewDecisionType.REJECT
    decision = record_decision(
        request,
        tenant,
        kind,
        reason,
        idempotency_key,
        side=ReviewerSide.TENANT,
        submission=request.current_submission,
    )
    status = ReviewStatus.APPROVED if confirm else ReviewStatus.REJECTED
    if confirm:
        make_current(
            request,
            document,
            version,
            tenant,
            action="CONFIRM_DOCUMENT_VERSION",
            reason="Confirmed by the tenant",
            on_behalf_of=on_behalf_of,
        )
    finish(request, status, tenant, now=now, applied=confirm)
    record_transition(
        request,
        status,
        "CONFIRM" if confirm else "FLAG",
        tenant,
        reason or "Confirmed by the tenant",
        from_status=ReviewStatus.PENDING_REVIEW,
        submission=request.current_submission,
        decision=decision,
        on_behalf_of=on_behalf_of,
    )
    owners = current_owner_users(document.property_unit.property)
    notices.document_confirmation_answered(
        document,
        owners,
        on_behalf_of or tenant,
        version.title,
        "confirmed" if confirm else "flagged",
        reason,
    )


def make_current(request, document, version, actor, *, action, reason, on_behalf_of=None):
    before = document.current_version.version_no if document.current_version else None
    record_change(
        request,
        actor,
        action,
        {"current_version": before},
        {"current_version": version.version_no},
        reason,
        on_behalf_of=on_behalf_of,
    )
    document.current_version = version
    document.updated_by = actor
    document.row_version += 1
    document.save()
