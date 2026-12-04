from notifications.models import NotificationKind as Kind
from notifications.services.shared import notify
from tenancies.models import TenancyParty


def _tenancy_id(request):
    return request.target.condition_record.tenancy_id


def _scope_tenancy_id(request):
    scope = request.scopes.first()
    return scope.tenancy_id if scope else None


def _name(person):
    return f"{person.first_name} {person.last_name}"


def submitted(request, author, owners, title):
    notify(
        owners,
        kind=Kind.CONDITION_EVIDENCE_SUBMITTED,
        title="A tenant added a condition account",
        body=f"{_name(author)} added: {title}. Open the unit to approve or reject it.",
        subject_id=_tenancy_id(request),
    )


def approved(request, title):
    notify(
        [request.requested_by],
        kind=Kind.CONDITION_EVIDENCE_APPROVED,
        title="Your condition account was approved",
        body=f"Your landlord approved: {title}",
        subject_id=_tenancy_id(request),
    )


def rejected(request, title, reason):
    notify(
        [request.requested_by],
        kind=Kind.CONDITION_EVIDENCE_REJECTED,
        title="Your condition account was rejected",
        body=f"Your landlord rejected: {title}. Reason: {reason}",
        subject_id=_tenancy_id(request),
    )


def escalated(case, admins, escalator, title, reason):
    notify(
        admins,
        kind=Kind.REVIEW_CASE_ESCALATED,
        title="A condition report needs an admin decision",
        body=f"{_name(escalator)} asked for a decision on: {title}. Reason: {reason}",
        subject_id=case.pk,
    )


def decided(report, owners, title, outcome, reason):
    notify(
        [report.requested_by, *owners],
        kind=Kind.REVIEW_CASE_DECIDED,
        title=f"An admin {outcome} a condition report",
        body=f"An admin {outcome}: {title}. Reason: {reason}",
        subject_id=_tenancy_id(report),
    )


def information_requested(request, title, reason, asker="Your landlord"):
    notify(
        [request.requested_by],
        kind=Kind.CONDITION_EVIDENCE_INFO_REQUESTED,
        title=f"{asker} asked for more information",
        body=f"About: {title}. They asked: {reason}",
        subject_id=_tenancy_id(request),
    )


def information_provided(request, author, owners, title, message):
    notify(
        owners,
        kind=Kind.CONDITION_EVIDENCE_INFO_PROVIDED,
        title="A tenant answered your question",
        body=f"{_name(author)} replied about: {title}. {message}",
        subject_id=_tenancy_id(request),
    )


def admin_question_for_owners(report, owners, title, reason):
    notify(
        owners,
        kind=Kind.CONDITION_EVIDENCE_INFO_REQUESTED,
        title="An admin asked for more information",
        body=f"About a tenant's report: {title}. They asked: {reason}",
        subject_id=_tenancy_id(report),
    )


def information_provided_to_admins(
    case, admins, author, title, message, kind=Kind.REVIEW_CASE_ESCALATED
):
    notify(
        admins,
        kind=kind,
        title="An admin's question was answered",
        body=f"{_name(author)} replied about: {title}. {message}",
        subject_id=case.pk,
    )


def correction_requested(request, admins, asker, title):
    notify(
        admins,
        kind=Kind.CONDITION_CORRECTION_REQUESTED,
        title="A condition note needs a correction decision",
        body=f"{_name(asker)} asked for a correction to: {title}.",
        subject_id=request.pk,
    )


def correction_decided(request, owners, title, outcome, reason):
    notify(
        [request.requested_by, *owners],
        kind=Kind.CONDITION_CORRECTION_DECIDED,
        title=f"An admin {outcome} a condition correction",
        body=f"An admin {outcome} the correction to: {title}. Reason: {reason}",
        subject_id=_scope_tenancy_id(request),
    )


def removal_requested(request, admins, asker, count):
    notify(
        admins,
        kind=Kind.DATA_REMOVAL_REQUESTED,
        title="A data removal needs a decision",
        body=f"{_name(asker)} asked to remove {count} condition record(s).",
        subject_id=request.pk,
    )


def removal_decided(request, owners, outcome, reason):
    notify(
        [request.requested_by, *owners],
        kind=Kind.DATA_REMOVAL_DECIDED,
        title=f"An admin {outcome} a data removal",
        body=f"An admin {outcome} the removal request. Reason: {reason}",
        subject_id=_scope_tenancy_id(request),
    )


def _tenants_of(document):
    parties = TenancyParty.objects.filter(tenancy_id=document.tenancy_id).current()
    return [party.tenant for party in parties.select_related("tenant")]


def document_added_by_tenant(document, owners, tenant, title):
    notify(
        owners,
        kind=Kind.DOCUMENT_ADDED,
        title="A tenant added a document",
        body=f"{_name(tenant)} added: {title}.",
        subject_id=document.tenancy_id,
    )


def document_added(document, title):
    if document.tenancy_id is None:
        return
    notify(
        _tenants_of(document),
        kind=Kind.DOCUMENT_ADDED,
        title="A document was added to your tenancy",
        body=f"Your landlord added: {title}.",
        subject_id=document.tenancy_id,
    )


def document_confirmation_requested(document, title):
    notify(
        _tenants_of(document),
        kind=Kind.DOCUMENT_CONFIRMATION_REQUESTED,
        title="A document needs your confirmation",
        body=f"Your landlord published: {title}. Open your tenancy to confirm or flag it.",
        subject_id=document.tenancy_id,
    )


def document_escalated(case, admins, escalator, others, title, reason):
    notify(
        admins,
        kind=Kind.DOCUMENT_ESCALATED,
        title="A document needs an admin decision",
        body=f"{_name(escalator)} asked for a decision on: {title}. Reason: {reason}",
        subject_id=case.pk,
    )
    notify(
        others,
        kind=Kind.DOCUMENT_SENT_TO_ADMIN,
        title="A document was sent to an admin",
        body=f"{_name(escalator)} asked an admin to decide: {title}. Reason: {reason}",
        subject_id=case.parent_request.target.document.tenancy_id,
    )


def document_question(document, people, title, reason):
    notify(
        people,
        kind=Kind.DOCUMENT_CONFIRMATION_REQUESTED,
        title="An admin asked about a document",
        body=f"About: {title}. They asked: {reason}",
        subject_id=document.tenancy_id,
    )


def document_decided(document, people, title, outcome, reason):
    notify(
        people,
        kind=Kind.DOCUMENT_DECIDED,
        title=f"An admin {outcome} a document",
        body=f"An admin {outcome}: {title}. Reason: {reason}",
        subject_id=document.tenancy_id,
    )


def document_confirmation_answered(document, owners, tenant, title, outcome, reason=None):
    notify(
        owners,
        kind=Kind.DOCUMENT_CONFIRMATION_ANSWERED,
        title=f"A tenant {outcome} a document",
        body=f"{_name(tenant)} {outcome}: {title}." + (f" Reason: {reason}" if reason else ""),
        subject_id=document.tenancy_id,
    )
