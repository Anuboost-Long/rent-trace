from notifications.models import Notification
from notifications.services.shared.push import push_after_commit


def notify(recipients, *, kind, title, body, subject_id=None):
    """Writes one inbox row per person. Call it inside the action's own transaction."""
    people = {person.pk: person for person in recipients}
    created = Notification.objects.bulk_create(
        Notification(recipient=person, kind=kind, title=title, body=body, subject_id=subject_id)
        for person in people.values()
    )
    push_after_commit(created)
