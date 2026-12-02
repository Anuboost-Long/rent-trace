from rest_framework.exceptions import ValidationError

from reviews.models import ReviewRequest, ReviewStatus
from reviews.services.shared import notices
from reviews.services.shared.admins import admins_who_can_decide
from reviews.services.shared.decisions import move
from reviews.services.shared.history import record_transition

NOT_ASKED = "An admin has not asked anyone for more information on this."


def waiting_case(report):
    """The admin case whose question is still unanswered, or None."""
    return (
        ReviewRequest.objects.cases_for(report)
        .select_for_update()
        .filter(status=ReviewStatus.NEEDS_INFORMATION)
        .first()
    )


def require_waiting_case(report):
    case = waiting_case(report)
    if case is None or report.status != ReviewStatus.NEEDS_INFORMATION:
        raise ValidationError({"request": NOT_ASKED})
    return case


def return_to_admin(
    report, case, user, message, title, *, submission=None, on_behalf_of=None, notice_kind=None
):
    """Either side's answer puts the case back in the admin's queue, with the answer on record."""
    move(report, ReviewStatus.DISPUTED, user)
    move(case, ReviewStatus.PENDING_REVIEW, user)
    for request, before in (
        (report, ReviewStatus.NEEDS_INFORMATION),
        (case, ReviewStatus.NEEDS_INFORMATION),
    ):
        record_transition(
            request,
            request.status,
            "RESPOND",
            user,
            message,
            from_status=before,
            submission=submission,
            on_behalf_of=on_behalf_of,
        )
    extra = {"kind": notice_kind} if notice_kind else {}
    notices.information_provided_to_admins(
        case, admins_who_can_decide(), user, title, message, **extra
    )
