from django.db import transaction
from django.utils import timezone

from tenancies.models import TenancyStatus, TermChangeStatus
from tenancies.services.cancel_tenancy import cancel_locked
from tenancies.services.shared import notices
from tenancies.services.shared.terms import close_open_changes
from tenancies.services.shared.transitions import (
    current_tenants,
    has_not_started,
    lock_tenancy,
    release_tenants,
    require_status,
    revoke_open_invitations,
    save_status,
    sync_occupancy,
)


@transaction.atomic
def end_tenancy(*, actor, tenancy_id, owned_by=None):
    """End an active tenancy. One that hasn't started yet can't be ended, so it is cancelled."""
    tenancy = lock_tenancy(tenancy_id, owned_by)
    require_status(tenancy, {TenancyStatus.ACTIVE})
    if has_not_started(tenancy):
        return cancel_locked(tenancy, actor)
    today = timezone.now().date()
    if tenancy.end_date is None or tenancy.end_date > today:
        tenancy.end_date = today
    tenants = current_tenants(tenancy)
    release_tenants(tenants, today, actor)
    close_open_changes(tenancy, TermChangeStatus.CLOSED, timezone.now())
    save_status(tenancy, TenancyStatus.ENDED, actor)
    revoke_open_invitations(tenancy, actor, timezone.now())
    sync_occupancy(tenancy.property_unit, actor)
    notices.tenancy_ended(tenancy, [party.tenant for party in tenants])
    return tenancy
