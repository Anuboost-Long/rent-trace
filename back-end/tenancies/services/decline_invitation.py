from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from tenancies.services.accept_invitation import is_addressed_to
from tenancies.services.shared import notices
from tenancies.services.shared.invitations import INVALID_INVITATION
from tenancies.services.shared.joining import lock_pending_invitation


@transaction.atomic
def decline_invitation(*, user, token=None, invitation_id=None):
    """The invited person says no. The invitation ends for everyone and its sender is told."""
    now = timezone.now()
    invitation = lock_pending_invitation(now, token=token, invitation_id=invitation_id)
    if not is_addressed_to(invitation, user):
        raise ValidationError({"invitation": INVALID_INVITATION})
    invitation.invitee_declined_at = now
    invitation.invitee_declined_by = user
    invitation.revoked_at = now
    invitation.updated_by = user
    invitation.row_version += 1
    invitation.save()
    notices.invitation_declined(invitation, user)
    return invitation
