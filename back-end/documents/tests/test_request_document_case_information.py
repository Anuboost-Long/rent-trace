import uuid

from documents.tests.base import LANDLORD_URL
from documents.tests.test_escalate_document import ADMIN_CASES, EscalatedDocumentTestCase
from notifications.models import Notification
from reviews.models import ReviewRequest


class RequestDocumentCaseInformationTests(EscalatedDocumentTestCase):
    def escalated_case(self):
        self.flagged()
        self.assertEqual(self.tenant_escalates().status_code, 200)
        return self.case()

    def admin_asks(self, case, reason="Which clause do you mean?", key=None):
        self.as_user(self.admin)
        return self.post(
            f"{ADMIN_CASES}{case.pk}/request-information/",
            {"idempotency_key": str(key or uuid.uuid4()), "reason": reason},
        )

    def tenant_answers(self, message="Clause 4, the rent review."):
        self.as_user(self.tina)
        return self.post(
            f"{self.tenant_url}versions/{self.version_id}/answer-admin/", {"message": message}
        )

    def landlord_answers(self, message="The review is allowed by clause 4."):
        self.as_user(self.lou)
        return self.post(
            f"{LANDLORD_URL}{self.document['id']}/versions/{self.version_id}/answer-admin/",
            {"message": message},
        )

    def version_now(self):
        self.as_user(self.tina)
        return self.client.get(self.tenant_url).data[0]["versions"][0]

    def test_an_admin_asks_before_deciding_and_both_sides_are_told(self):
        case = self.escalated_case()

        response = self.admin_asks(case)

        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data["status"], "NEEDS_INFORMATION")
        self.assertEqual(self.version_now()["confirmation"], "INFORMATION_REQUESTED")
        for person in (self.tina, self.lou):
            self.assertTrue(
                Notification.objects.filter(
                    recipient=person,
                    kind="DOCUMENT_CONFIRMATION_REQUESTED",
                    title="An admin asked about a document",
                )
            )

    def test_the_tenant_answers_and_the_case_returns_to_the_admin(self):
        case = self.escalated_case()
        self.admin_asks(case)

        response = self.tenant_answers()

        self.assertEqual(response.status_code, 200, response.data)
        version = response.data["versions"][0]
        self.assertEqual(version["confirmation"], "ESCALATED")
        self.assertEqual(
            [(row["kind"], row["text"]) for row in version["information_thread"]],
            [("QUESTION", "Which clause do you mean?"), ("REPLY", "Clause 4, the rent review.")],
        )
        case.refresh_from_db()
        self.assertEqual(case.status, "PENDING_REVIEW")
        self.assertTrue(
            Notification.objects.filter(
                recipient=self.admin, title="An admin's question was answered"
            )
        )

    def test_the_landlord_can_answer_too(self):
        case = self.escalated_case()
        self.admin_asks(case)

        response = self.landlord_answers()

        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data["versions"][0]["information_thread"][-1]["kind"], "REPLY")
        case.refresh_from_db()
        self.assertEqual(case.status, "PENDING_REVIEW")

    def test_after_an_answer_the_admin_can_decide(self):
        case = self.escalated_case()
        self.admin_asks(case)
        self.tenant_answers()

        response = self.decide(case.pk, "approve")

        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(ReviewRequest.objects.get(pk=case.pk).status, "APPROVED")

    def test_the_admin_sees_the_conversation_and_can_list_cases_waiting_for_an_answer(self):
        case = self.escalated_case()
        self.admin_asks(case)
        self.landlord_answers("Fine by me.")
        self.admin_asks(case, reason="And the tenant?")

        self.as_user(self.admin)
        waiting = self.client.get(f"{ADMIN_CASES}?status=NEEDS_INFORMATION").data["results"]

        self.assertEqual([row["id"] for row in waiting], [case.pk])
        self.assertEqual(
            [row["kind"] for row in waiting[0]["information_thread"]],
            ["QUESTION", "REPLY", "QUESTION"],
        )

    def test_a_question_needs_text_and_cannot_be_asked_twice_in_a_row(self):
        case = self.escalated_case()

        self.assertEqual(self.admin_asks(case, reason="  ").status_code, 400)
        self.assertEqual(self.admin_asks(case).status_code, 200)
        self.assertEqual(self.admin_asks(case).status_code, 400)

    def test_a_retry_with_the_same_key_changes_nothing(self):
        case = self.escalated_case()
        key = uuid.uuid4()
        self.admin_asks(case, key=key)

        self.assertEqual(self.admin_asks(case, key=key).status_code, 200)
        self.assertEqual(case.decisions.count(), 1)

    def test_nobody_can_answer_when_nothing_was_asked(self):
        self.escalated_case()

        self.assertEqual(self.tenant_answers().status_code, 400)
        self.assertEqual(self.landlord_answers().status_code, 400)

    def test_only_an_admin_can_ask(self):
        case = self.escalated_case()

        for person in (self.lou, self.tina):
            self.as_user(person)
            response = self.post(
                f"{ADMIN_CASES}{case.pk}/request-information/",
                {"idempotency_key": str(uuid.uuid4()), "reason": "Why?"},
            )
            self.assertEqual(response.status_code, 403)
