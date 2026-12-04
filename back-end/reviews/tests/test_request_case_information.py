from notifications.models import Notification
from reviews.models import ReviewRequest
from reviews.tests.base import ADMIN_URL, EvidenceApiTestCase


class RequestCaseInformationTests(EvidenceApiTestCase):
    def escalated(self):
        evidence = self.submitted()
        self.reject(evidence)
        self.escalate(evidence, self.tina)
        return evidence, ReviewRequest.objects.get(kind="DISPUTE")

    def admin_asks(self, case, **fields):
        return self.admin_decides(case.pk, "request-information", **fields)

    def test_an_admin_asks_the_tenant_a_question_before_deciding(self):
        evidence, case = self.escalated()
        self.sign_in_as_admin(email="admin@example.com")

        response = self.admin_asks(case, reason="Which wall is it?")

        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data["status"], "NEEDS_INFORMATION")
        report = ReviewRequest.objects.get(pk=evidence["id"])
        self.assertEqual(report.status, "NEEDS_INFORMATION")
        self.assertEqual(case.decisions.get().decision, "REQUEST_INFORMATION")
        self.assertEqual(case.decisions.get().reviewer_side, "ADMIN")

    def test_the_tenant_is_told_an_admin_asked_and_sees_the_question(self):
        evidence, case = self.escalated()
        self.sign_in_as_admin(email="admin@example.com")

        self.admin_asks(case, reason="Which wall is it?")

        told = Notification.objects.get(
            kind="CONDITION_EVIDENCE_INFO_REQUESTED", recipient=self.tina
        )
        self.assertIn("An admin", told.title)
        self.as_user(self.tina)
        shown = next(r for r in self.client.get(self.tenant_url).data if r["id"] == evidence["id"])
        question = shown["information_thread"][-1]
        self.assertEqual(question["kind"], "QUESTION")
        self.assertEqual(question["text"], "Which wall is it?")

    def test_the_tenants_answer_goes_back_to_the_admin_not_the_landlord(self):
        evidence, case = self.escalated()
        self.sign_in_as_admin(email="admin@example.com")
        self.admin_asks(case)

        response = self.respond(evidence, description="North wall, behind the bed.")

        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data["status"], "DISPUTED")
        case.refresh_from_db()
        self.assertEqual(case.status, "PENDING_REVIEW")
        answered = Notification.objects.filter(title="An admin's question was answered")
        self.assertTrue(answered.exists())
        self.assertFalse(Notification.objects.filter(kind="CONDITION_EVIDENCE_INFO_PROVIDED"))

    def test_after_the_answer_the_admin_can_decide(self):
        evidence, case = self.escalated()
        self.sign_in_as_admin(email="admin@example.com")
        self.admin_asks(case)
        self.respond(evidence)
        self.sign_in_as_admin(email="second.admin@example.com")

        response = self.admin_decides(case.pk, "approve")

        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(ReviewRequest.objects.get(pk=evidence["id"]).status, "APPROVED")

    def test_the_cases_waiting_for_the_tenant_can_be_listed(self):
        _, case = self.escalated()
        self.sign_in_as_admin(email="admin@example.com")
        self.admin_asks(case)

        waiting = self.client.get(f"{ADMIN_URL}?status=NEEDS_INFORMATION").data["results"]
        queue = self.client.get(ADMIN_URL).data["results"]

        self.assertEqual([row["id"] for row in waiting], [case.pk])
        self.assertEqual(queue, [])

    def test_a_question_needs_text_and_cannot_be_asked_twice_in_a_row(self):
        _, case = self.escalated()
        self.sign_in_as_admin(email="admin@example.com")

        self.assertEqual(self.admin_asks(case, reason="  ").status_code, 400)
        self.assertEqual(self.admin_asks(case).status_code, 200)
        self.assertEqual(self.admin_asks(case).status_code, 400)

    def test_a_retry_with_the_same_key_changes_nothing(self):
        import uuid

        _, case = self.escalated()
        self.sign_in_as_admin(email="admin@example.com")
        key = uuid.uuid4()
        self.admin_asks(case, key=key)

        self.assertEqual(self.admin_asks(case, key=key).status_code, 200)
        self.assertEqual(case.decisions.count(), 1)

    def test_only_an_admin_can_ask(self):
        _, case = self.escalated()

        for person in (self.lou, self.tina):
            self.as_user(person)
            response = self.post(
                f"{ADMIN_URL}{case.pk}/request-information/",
                {"idempotency_key": "6f1d4a52-0b6c-4d57-8f2e-9a3c1b7e5d10", "reason": "Why?"},
            )
            self.assertEqual(response.status_code, 403)

    def test_a_case_nobody_escalated_is_a_404(self):
        evidence = self.submitted()
        self.reject(evidence)
        case = ReviewRequest.objects.get(kind="DISPUTE")
        self.sign_in_as_admin(email="admin@example.com")

        self.assertEqual(self.admin_asks(case).status_code, 404)

    def answer_as_landlord(self, evidence, message="The wall was damp when they moved in."):
        self.as_user(self.lou)
        return self.post(
            f"/api/landlord/condition-evidence/{evidence['id']}/answer-admin/", {"message": message}
        )

    def test_the_landlord_is_asked_too_and_can_answer(self):
        evidence, case = self.escalated()
        self.sign_in_as_admin(email="admin@example.com")
        self.admin_asks(case, reason="Was it damp before?")

        asked = Notification.objects.filter(
            kind="CONDITION_EVIDENCE_INFO_REQUESTED", recipient=self.lou
        )
        response = self.answer_as_landlord(evidence)

        self.assertTrue(asked.exists())
        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data["status"], "DISPUTED")
        case.refresh_from_db()
        self.assertEqual(case.status, "PENDING_REVIEW")
        self.assertEqual(response.data["information_thread"][-1]["kind"], "REPLY")
        self.assertEqual(
            response.data["information_thread"][-1]["text"], "The wall was damp when they moved in."
        )

    def test_the_landlord_cannot_answer_when_nobody_asked(self):
        evidence, _ = self.escalated()

        self.assertEqual(self.answer_as_landlord(evidence).status_code, 400)

    def test_someone_else_cannot_answer(self):
        evidence, case = self.escalated()
        self.sign_in_as_admin(email="admin@example.com")
        self.admin_asks(case)
        self.as_user(self.tina)

        response = self.post(
            f"/api/landlord/condition-evidence/{evidence['id']}/answer-admin/", {"message": "Hi"}
        )

        self.assertEqual(response.status_code, 403)

    def test_the_admin_sees_the_questions_and_the_answers_from_both_sides(self):
        evidence, case = self.escalated()
        self.sign_in_as_admin(email="admin@example.com")
        self.admin_asks(case, reason="Was it damp before?")
        self.respond(evidence, message="No, it started in June.")
        self.sign_in_as_admin(email="second.admin@example.com")
        self.admin_asks(case, reason="Any photos from before?")
        self.answer_as_landlord(evidence, message="None that I can find.")
        self.sign_in_as_admin(email="third.admin@example.com")

        listed = self.client.get(ADMIN_URL).data["results"][0]

        self.assertEqual(
            [(row["kind"], row["text"]) for row in listed["information_thread"]],
            [
                ("QUESTION", "Was it damp before?"),
                ("REPLY", "No, it started in June."),
                ("QUESTION", "Any photos from before?"),
                ("REPLY", "None that I can find."),
            ],
        )
