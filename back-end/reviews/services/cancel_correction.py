from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from reviews.models import ReviewStatus
from reviews.services.shared.acting import requester_acted_for
from reviews.services.shared.decisions import finish
from reviews.services.shared.history import record_transition
from reviews.services.shared.scope import find_correction_I_asked, reloaded_correction

NOT_WAITING = "This correction has already been decided or withdrawn."


@transaction.atomic
def cancel_correction(*, user, request_id, as_admin=False):
    request = find_correction_I_asked(user, request_id, lock=True, as_admin=as_admin)
    if request.status != ReviewStatus.PENDING_REVIEW:
        raise ValidationError({"request": NOT_WAITING})
    finish(request, ReviewStatus.CANCELLED, user, now=timezone.now())
    record_transition(
        request,
        ReviewStatus.CANCELLED,
        "CANCEL",
        user,
        "Withdrawn by the person who asked",
        from_status=ReviewStatus.PENDING_REVIEW,
        on_behalf_of=requester_acted_for(request, as_admin=as_admin),
    )
    return reloaded_correction(request)
