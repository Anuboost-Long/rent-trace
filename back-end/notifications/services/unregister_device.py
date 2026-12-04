from django.utils import timezone

from notifications.models import PushDevice


def unregister_device(*, user, token):
    """Stops pushes to this phone for this person. Unknown tokens are not an error."""
    PushDevice.objects.holding(token).filter(user=user).update(
        deleted_at=timezone.now(), deleted_by=user
    )
