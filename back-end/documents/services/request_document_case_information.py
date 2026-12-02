from django.db import transaction
from rest_framework.exceptions import ValidationError

from documents.services.decide_document_case import find_document_case
from documents.services.escalate_document_version import tenants_of
from properties.services.shared.queries import current_owner_users
from reviews.models import ReviewDecisionType, ReviewerSide, ReviewRequest, ReviewStatus
from reviews.services.shared import notices
from reviews.services.shared.decisions import (
    move,
    record_decision,
    require_pending,
    was_already_decided,
)
from reviews.services.shared.history import record_transition

NOT_WITH_ADMIN = "This document is not waiting for an admin."


@transaction.atomic
def request_document_case_information(*, admin, case_id, reason, idempotency_key):
    """The admin asks the tenant and the landlord a question about a paper before deciding."""
    case = find_document_case(case_id, lock=True)
    if was_already_decided(case, idempotency_key):
        return case
    require_pending(case)
    report = ReviewRequest.objects.select_for_update(of=("self",)).get(pk=case.parent_request_id)
    if report.status != ReviewStatus.DISPUTED:
        raise ValidationError({"case": NOT_WITH_ADMIN})
    reason = reason.strip()
    submission = report.current_submission
    version = submission.proposed_document_version
    decision = record_decision(
        case,
        admin,
        ReviewDecisionType.REQUEST_INFORMATION,
        reason,
        idempotency_key,
        side=ReviewerSide.ADMIN,
        submission=submission,
    )
    move(case, ReviewStatus.NEEDS_INFORMATION, admin)
    move(report, ReviewStatus.NEEDS_INFORMATION, admin)
    record_transition(
        case,
        ReviewStatus.NEEDS_INFORMATION,
        "ADMIN_REQUEST_INFORMATION",
        admin,
        reason,
        from_status=ReviewStatus.PENDING_REVIEW,
        submission=submission,
        decision=decision,
    )
    record_transition(
        report,
        ReviewStatus.NEEDS_INFORMATION,
        "REQUEST_INFORMATION",
        admin,
        reason,
        from_status=ReviewStatus.DISPUTED,
        submission=submission,
    )
    document = version.document
    people = [*current_owner_users(document.property_unit.property), *tenants_of(document)]
    notices.document_question(document, people, version.title, reason)
    return case
