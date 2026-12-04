from django.db import transaction
from rest_framework.exceptions import ValidationError

from properties.services.shared.queries import current_owner_users
from reviews.models import ReviewDecisionType, ReviewerSide, ReviewStatus
from reviews.services.shared import notices
from reviews.services.shared.cases import find_admin_case
from reviews.services.shared.decisions import (
    move,
    record_decision,
    require_pending,
    was_already_decided,
)
from reviews.services.shared.history import record_transition

NOT_WITH_ADMIN = "This report is not waiting for an admin."


@transaction.atomic
def request_case_information(*, admin, case_id, reason, idempotency_key):
    """The admin asks the tenant who wrote the report a question before deciding."""
    case = find_admin_case(case_id, lock=True)
    if was_already_decided(case, idempotency_key):
        return case
    require_pending(case)
    report = case.parent_request
    if report.status != ReviewStatus.DISPUTED:
        raise ValidationError({"request": NOT_WITH_ADMIN})
    reason = reason.strip()
    submission = report.current_submission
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
    title = submission.proposed_condition_version.title
    place = report.target.condition_record.property_unit.property
    notices.information_requested(report, title, reason, asker="An admin")
    notices.admin_question_for_owners(report, current_owner_users(place), title, reason)
    return case
