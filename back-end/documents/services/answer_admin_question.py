from django.db import transaction

from documents.services.shared.waiting_versions import find_version, versions_with_confirmation
from notifications.models import NotificationKind
from properties.services.shared.queries import live_properties
from reviews.models import ReviewRequest
from reviews.services.shared.admin_questions import require_waiting_case, return_to_admin
from tenancies.services.request_housemate import lock_my_tenancy


@transaction.atomic
def answer_admin_question_for_tenant(*, tenant, tenancy_id, version_id, message):
    tenancy = lock_my_tenancy(tenant, tenancy_id)
    versions = versions_with_confirmation().filter(document__tenancy_id=tenancy.pk)
    return _answer(find_version(versions, version_id), tenant, message)


@transaction.atomic
def answer_admin_question_for_landlord(*, landlord, version_id, message):
    versions = versions_with_confirmation().filter(
        document__property_unit__property__in=live_properties(landlord)
    )
    return _answer(find_version(versions, version_id), landlord, message)


def _answer(version, user, message):
    report = ReviewRequest.objects.select_for_update(of=("self",)).get(
        pk=version.confirmation_request_id
    )
    case = require_waiting_case(report)
    return_to_admin(
        report,
        case,
        user,
        message.strip(),
        version.title,
        notice_kind=NotificationKind.DOCUMENT_ESCALATED,
    )
    return version.document
