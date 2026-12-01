from accounts.models import AccountAccessHistory, RoleChangeHistory


def list_audit_entries(*, q=None, source=None, user_id=None):
    """Changes to people and to roles, newest first, with who made them and why."""
    parts = []
    if source in (None, "ACCOUNT"):
        accounts = AccountAccessHistory.objects.all()
        if user_id is not None:
            accounts = accounts.filter(user_id=user_id)
        if q:
            accounts = accounts.matching(q)
        parts.append(accounts.audit_rows())
    if source in (None, "ROLE") and user_id is None:
        roles = RoleChangeHistory.objects.all()
        if q:
            roles = roles.matching(q)
        parts.append(roles.audit_rows())
    first, *rest = parts
    rows = first.union(*rest, all=True) if rest else first
    return rows.order_by("-created_at", "-id")
