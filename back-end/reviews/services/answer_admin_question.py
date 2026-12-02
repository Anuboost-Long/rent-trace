from django.db import transaction

from reviews.services.shared.admin_questions import require_waiting_case, return_to_admin
from reviews.services.shared.scope import find_evidence_I_answer, reloaded


@transaction.atomic
def answer_admin_question(*, user, request_id, message):
    """The landlord answers an admin's question about a tenant's report on their property."""
    report = find_evidence_I_answer(user, request_id, lock=True)
    case = require_waiting_case(report)
    title = report.current_submission.proposed_condition_version.title
    return_to_admin(report, case, user, message.strip(), title)
    return reloaded(report)
