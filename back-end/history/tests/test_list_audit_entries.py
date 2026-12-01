from users.tests.base import UsersApiTestCase

URL = "/api/admin/audit/"


class ListAuditEntriesTests(UsersApiTestCase):
    def test_an_admin_sees_account_and_role_changes_with_who_and_why(self):
        admin = self.sign_in_as_admin(super_admin=True)
        ann = self.make_user("ann@example.com")
        self.post(f"/api/users/{ann.pk}/deactivate/", {"reason": "Spam reports"})
        self.post(
            "/api/access/roles/",
            {"code": "HELPDESK", "name": "Helpdesk", "permission_codes": []},
        )

        response = self.client.get(URL)

        self.assertEqual(response.status_code, 200, response.data)
        rows = response.data["results"]
        account = next(r for r in rows if r["source"] == "ACCOUNT" and r["target_id"] == ann.pk)
        self.assertEqual(account["reason"], "Spam reports")
        self.assertEqual(account["actor_id"], admin.pk)
        self.assertIn("ann@example.com", account["target_detail"])
        self.assertTrue(any(r["source"] == "ROLE" for r in rows))
        self.assertEqual([r["at"] for r in rows], sorted((r["at"] for r in rows), reverse=True))

    def test_filters_by_source_person_and_text(self):
        self.sign_in_as_admin(super_admin=True)
        ann = self.make_user("ann@example.com")
        bob = self.make_user("bob@example.com", first_name="Bob")
        self.post(f"/api/users/{ann.pk}/deactivate/", {"reason": "Spam reports"})
        self.post(f"/api/users/{bob.pk}/deactivate/", {"reason": "Asked to leave"})

        mine = self.client.get(URL, {"user_id": ann.pk}).data["results"]
        found = self.client.get(URL, {"q": "asked to leave"}).data["results"]
        roles = self.client.get(URL, {"source": "ROLE"}).data["results"]

        self.assertTrue(mine)
        self.assertTrue(all(r["target_id"] == ann.pk for r in mine))
        self.assertEqual({r["target_id"] for r in found}, {bob.pk})
        self.assertTrue(all(r["source"] == "ROLE" for r in roles))

    def test_values_that_look_secret_are_left_out(self):
        self.sign_in_as_admin(super_admin=True)
        ann = self.make_user("ann@example.com")
        ann.access_history.create(
            action="TEST",
            before_values={"password_hash": "x", "status": "ACTIVE"},
            after_values={"mfa_secret": "y", "status": "SUSPENDED"},
            reason="Test",
            correlation_id="00000000-0000-0000-0000-000000000001",
        )

        row = next(
            r
            for r in self.client.get(URL, {"user_id": ann.pk}).data["results"]
            if r["action"] == "TEST"
        )

        self.assertEqual(row["before_values"], {"status": "ACTIVE"})
        self.assertEqual(row["after_values"], {"status": "SUSPENDED"})

    def test_an_admin_without_the_permission_and_parties_are_refused(self):
        self.limited_admin_role(code="NO_AUDIT", without=("audit.view",))
        helper = self.make_admin_user("helper@example.com", "NO_AUDIT")
        self.sign_in_user(helper)
        self.assertEqual(self.client.get(URL).status_code, 403)

        tenant = self.make_user("tina@example.com")
        self.sign_in_user(tenant)
        self.assertEqual(self.client.get(URL).status_code, 403)
