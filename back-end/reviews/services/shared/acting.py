from rest_framework.exceptions import ValidationError

from properties.services.shared.queries import current_owner_users

NO_OWNER = "This property has no current owner to act for."


def primary_owner(place):
    owners = current_owner_users(place)
    if not owners:
        raise ValidationError({"request": NO_OWNER})
    return owners[0]


def owner_acted_for(request, *, as_admin):
    """The primary owner a super admin acts for; None when the landlord acts themselves."""
    if not as_admin:
        return None
    return primary_owner(request.target.condition_record.property_unit.property)


def requester_acted_for(request, *, as_admin):
    """Whoever asked, when a super admin withdraws for them; None when they withdraw themselves."""
    return request.requested_by if as_admin else None


def author_acted_for(request, *, as_admin):
    """The report's author a super admin acts for; None when the author acts themselves."""
    return request.requested_by if as_admin else None
