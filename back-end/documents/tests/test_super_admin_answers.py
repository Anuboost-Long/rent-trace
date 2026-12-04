import uuid

from documents.models import Document
from documents.tests.base import ADMIN_URL, DocumentApiTestCase
from history.models import BusinessChangeHistory
from reviews.models import ReviewStatusHistory


class SuperAdminAnswerTests(DocumentApiTestCase):
    def boss(self, super_admin=True):
        return self.sign_in_as_admin(super_admin=super_admin, email="boss@example.com")

    def answer_as_admin(self, version_id, action, key=None, **extra):
        return self.post(
            f"{ADMIN_URL}versions/{version_id}/{action}/",
            {"idempotency_key": str(key or uuid.uuid4()), **extra},
        )

    def waiting_version(self):
        return self.published()["versions"][0]["id"]

    def test_a_super_admin_confirms_for_the_primary_tenant(self):
        version_id = self.waiting_version()
        boss = self.boss()

        response = self.answer_as_admin(version_id, "confirm")

        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data["current_version_id"], version_id)
        self.assertEqual(response.data["versions"][0]["confirmation"], "CONFIRMED")
        row = ReviewStatusHistory.objects.get(action="CONFIRM")
        self.assertEqual((row.actor, row.on_behalf_of), (boss, self.tina))
        change = BusinessChangeHistory.objects.get(action="CONFIRM_DOCUMENT_VERSION")
        self.assertEqual((change.created_by, change.on_behalf_of), (boss, self.tina))

    def test_a_super_admin_flags_for_the_tenant_with_a_reason(self):
        version_id = self.waiting_version()
        self.boss()

        self.assertEqual(self.answer_as_admin(version_id, "flag", reason="  ").status_code, 400)
        response = self.answer_as_admin(version_id, "flag", reason="The bond is wrong.")

        self.assertEqual(response.data["versions"][0]["confirmation"], "FLAGGED")
        self.assertIsNone(Document.objects.get().current_version)
        self.assertEqual(ReviewStatusHistory.objects.get(action="FLAG").on_behalf_of, self.tina)

    def test_retrying_the_same_key_changes_nothing_and_a_new_answer_is_refused(self):
        version_id = self.waiting_version()
        self.boss()
        key = uuid.uuid4()
        self.answer_as_admin(version_id, "confirm", key=key)

        self.assertEqual(self.answer_as_admin(version_id, "confirm", key=key).status_code, 200)
        self.assertEqual(
            self.answer_as_admin(version_id, "flag", reason="Too late").status_code, 400
        )
        self.assertEqual(ReviewStatusHistory.objects.filter(action="CONFIRM").count(), 1)

    def test_a_super_admin_escalates_a_flagged_version_for_the_tenant(self):
        version_id = self.waiting_version()
        boss = self.boss()
        self.answer_as_admin(version_id, "flag", reason="The bond is wrong.")

        response = self.answer_as_admin(version_id, "escalate", reason="Please decide.")

        self.assertEqual(response.status_code, 200, response.data)
        row = ReviewStatusHistory.objects.get(action="ESCALATE")
        self.assertEqual((row.actor, row.on_behalf_of), (boss, self.tina))

    def test_a_paper_with_no_tenancy_is_a_404(self):
        self.as_user(self.lou)
        other = self.client.post(
            "/api/landlord/documents/",
            {
                "unit_id": self.unit.pk,
                "document_type": "OTHER",
                "title": "House rules",
                "file": self.pdf("rules.pdf"),
            },
            format="multipart",
        )
        self.boss()

        response = self.answer_as_admin(other.data["versions"][0]["id"], "confirm")

        self.assertEqual(response.status_code, 404)

    def test_a_regular_admin_gets_403(self):
        version_id = self.waiting_version()
        self.boss(super_admin=False)

        for action, extra in (("confirm", {}), ("flag", {"reason": "No."})):
            self.assertEqual(self.answer_as_admin(version_id, action, **extra).status_code, 403)
        self.assertEqual(
            self.answer_as_admin(version_id, "escalate", reason="No.").status_code, 403
        )
