from history.models import BusinessChangeHistory


def list_change_history(*, entity=None, entity_id=None):
    rows = BusinessChangeHistory.objects.with_context()
    if entity is not None:
        rows = rows.for_entity(entity, entity_id)
    return rows.order_by("-id")
