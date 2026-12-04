from django.db import transaction
from django.utils import timezone

from notifications.integrations import expo_push
from notifications.models import PushDevice


def _messages(notifications, devices):
    by_person = {}
    for device in devices:
        by_person.setdefault(device.user_id, []).append(device)
    return [
        {
            "to": device.token,
            "title": notification.title,
            "body": notification.body,
            "sound": "default",
            "data": {
                "notification_id": notification.pk,
                "kind": notification.kind,
                "subject_id": notification.subject_id,
            },
        }
        for notification in notifications
        for device in by_person.get(notification.recipient_id, [])
    ]


def _drop_dead_tokens(messages, tickets):
    dead = [
        message["to"]
        for message, ticket in zip(messages, tickets, strict=False)
        if ticket.get("details", {}).get("error") == "DeviceNotRegistered"
    ]
    if dead:
        PushDevice.objects.registered().filter(token__in=dead).update(deleted_at=timezone.now())


def _push(notifications):
    devices = list(PushDevice.objects.for_users({n.recipient_id for n in notifications}))
    messages = _messages(notifications, devices)
    if messages:
        _drop_dead_tokens(messages, expo_push.send(messages))


def push_after_commit(notifications):
    """Pushes each new inbox row to its recipient's phones once the action has committed."""
    rows = list(notifications)
    if rows:
        transaction.on_commit(lambda: _push(rows))
