from reviews.models import ReviewRequest
from reviews.tests.base import EvidenceApiTestCase

CORRECTIONS = "/api/admin/condition-corrections/"
REMOVALS = "/api/admin/removal-requests/"


class SuperAdminRequestTests(EvidenceApiTestCase):
    def approved_record(self):
        evidence = self.submitted()
        self.approve(evidence)
        return self.record_of(evidence)

    def boss(self, super_admin=True):
        return self.sign_in_as_admin(super_admin=super_admin, email="boss@example.com")

    def history_of(self, request_id):
        return ReviewRequest.objects.get(pk=request_id).status_history.order_by("sequence_no")

    def test_a_super_admin_asks_for_a_correction_as_the_primary_owner(self):
        record_id = self.approved_record()
        boss = self.boss()

        response = self.post(CORRECTIONS + "ask/", self.correction_fields(record_id))

        self.assertEqual(response.status_code, 201, response.data)
        request = ReviewRequest.objects.get(pk=response.data["id"])
        self.assertEqual(request.requested_by, self.lou)
        self.assertEqual(request.requester_side, "LANDLORD")
        row = self.history_of(request.pk).get()
        self.assertEqual((row.actor, row.on_behalf_of), (boss, self.lou))

    def test_the_landlord_sees_it_and_can_withdraw_it(self):
        record_id = self.approved_record()
        self.boss()
        asked = self.post(CORRECTIONS + "ask/", self.correction_fields(record_id)).data

        self.as_user(self.lou)
        listed = self.client.get(f"/api/landlord/condition-corrections/?unit_id={self.unit.pk}")
        cancelled = self.post(f"/api/landlord/condition-corrections/{asked['id']}/cancel/")

        self.assertEqual([row["id"] for row in listed.data], [asked["id"]])
        self.assertEqual(cancelled.data["status"], "CANCELLED")

    def test_only_one_correction_waits_per_note(self):
        record_id = self.approved_record()
        self.boss()
        self.post(CORRECTIONS + "ask/", self.correction_fields(record_id))

        again = self.post(CORRECTIONS + "ask/", self.correction_fields(record_id))

        self.assertEqual(again.status_code, 400)

    def test_a_super_admin_withdraws_a_tenants_correction_for_them(self):
        note = self.shown_note()
        asked = self.ask_tenant_correction(note["id"]).data
        boss = self.boss()

        response = self.post(f"{CORRECTIONS}{asked['id']}/cancel/")

        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data["status"], "CANCELLED")
        row = self.history_of(asked["id"]).last()
        self.assertEqual((row.action, row.actor, row.on_behalf_of), ("CANCEL", boss, self.tina))

    def test_a_decided_correction_cannot_be_withdrawn(self):
        note = self.shown_note()
        asked = self.ask_tenant_correction(note["id"]).data
        self.boss()
        self.decide_correction(asked["id"], "approve")

        self.assertEqual(self.post(f"{CORRECTIONS}{asked['id']}/cancel/").status_code, 400)

    def test_a_regular_admin_cannot_ask_or_withdraw(self):
        record_id = self.approved_record()
        note = self.shown_note()
        asked = self.ask_tenant_correction(note["id"]).data
        self.boss(super_admin=False)

        self.assertEqual(
            self.post(CORRECTIONS + "ask/", self.correction_fields(record_id)).status_code, 403
        )
        self.assertEqual(self.post(f"{CORRECTIONS}{asked['id']}/cancel/").status_code, 403)

    def test_a_super_admin_asks_for_a_removal_as_the_primary_owner(self):
        record_id = self.approved_record()
        boss = self.boss()

        response = self.post(
            REMOVALS + "ask/", {"record_ids": [record_id], "reason": "Not accurate."}
        )

        self.assertEqual(response.status_code, 201, response.data)
        request = ReviewRequest.objects.get(pk=response.data["id"])
        self.assertEqual((request.requested_by, request.requester_side), (self.lou, "LANDLORD"))
        row = self.history_of(request.pk).get()
        self.assertEqual((row.actor, row.on_behalf_of), (boss, self.lou))

    def test_a_removal_for_a_missing_record_is_a_404(self):
        self.boss()

        response = self.post(REMOVALS + "ask/", {"record_ids": [999999], "reason": "Gone."})

        self.assertEqual(response.status_code, 404)

    def test_a_super_admin_withdraws_a_tenants_removal_for_them(self):
        evidence = self.submitted()
        asked = self.ask_tenant_removal([self.record_of(evidence)]).data
        boss = self.boss()

        response = self.post(f"{REMOVALS}{asked['id']}/cancel/")

        self.assertEqual(response.status_code, 200, response.data)
        row = self.history_of(asked["id"]).last()
        self.assertEqual((row.actor, row.on_behalf_of), (boss, self.tina))

    def test_a_regular_admin_cannot_ask_for_a_removal(self):
        record_id = self.approved_record()
        self.boss(super_admin=False)

        response = self.post(REMOVALS + "ask/", {"record_ids": [record_id], "reason": "No."})

        self.assertEqual(response.status_code, 403)
