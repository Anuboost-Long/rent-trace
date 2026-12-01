from django.db import transaction
from django.utils import timezone

from notifications.models import PushDevice


@transaction.atomic
def register_device(*, user, token, platform):
    """Holds the token for this person; a phone someone else used before moves over."""
    device, _ = PushDevice.objects.update_or_create(
        token=token,
        defaults={
            "user": user,
            "platform": platform,
            "last_seen_at": timezone.now(),
            "deleted_at": None,
            "deleted_by": None,
        },
    )
    return device
