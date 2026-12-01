from django.db import transaction
from django.utils import timezone

from tenancies.models import TenancyStatus, TermChangeStatus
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
def cancel_tenancy(*, actor, tenancy_id, owned_by=None):
    """Cancel a draft or pending tenancy, or an active one whose start date hasn't passed yet."""
    tenancy = lock_tenancy(tenancy_id, owned_by)
    if tenancy.status == TenancyStatus.ACTIVE and has_not_started(tenancy):
        return cancel_locked(tenancy, actor)
    require_status(tenancy, {TenancyStatus.DRAFT, TenancyStatus.PENDING})
    return cancel_locked(tenancy, actor)


def cancel_locked(tenancy, actor):
    """Cancel a tenancy the caller already locked. It never started, so tenants are released."""
    was_active = tenancy.status == TenancyStatus.ACTIVE
    tenants = current_tenants(tenancy)
    release_tenants(tenants, timezone.now().date(), actor)
    close_open_changes(tenancy, TermChangeStatus.CLOSED, timezone.now())
    save_status(tenancy, TenancyStatus.CANCELLED, actor)
    revoke_open_invitations(tenancy, actor, timezone.now())
    if was_active:
        sync_occupancy(tenancy.property_unit, actor)
    notices.tenancy_cancelled(tenancy, [party.tenant for party in tenants])
    return tenancy
