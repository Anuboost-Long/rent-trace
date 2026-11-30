from users.tests.base import UsersApiTestCase


class CataloguePaginationTests(UsersApiTestCase):
    def test_permission_pages_are_bounded_and_legacy_catalogue_remains_a_list(self):
        self.sign_in_as_admin(super_admin=True)
        first = self.client.get("/api/access/permissions/page/?page=1&page_size=2")
        second = self.client.get("/api/access/permissions/page/?page=2&page_size=2")
        self.assertEqual(first.status_code, 200)
        self.assertEqual(len(first.data["results"]), 2)
        self.assertGreater(first.data["count"], 2)
        self.assertFalse(
            {p["code"] for p in first.data["results"]} & {p["code"] for p in second.data["results"]}
        )
        self.assertIsInstance(self.client.get("/api/access/permissions/").data, list)

    def test_role_pages_are_bounded_and_include_parent_name(self):
        self.sign_in_as_admin(super_admin=True)
        page = self.client.get("/api/access/roles/page/?page_size=2")
        self.assertEqual(page.status_code, 200)
        self.assertLessEqual(len(page.data["results"]), 2)
        self.assertIn("parent_name", page.data["results"][0])
        self.assertIsInstance(self.client.get("/api/access/roles/").data, list)

    def test_pages_require_access_permission(self):
        self.client.credentials()
        self.assertEqual(self.client.get("/api/access/roles/page/").status_code, 401)
        self.assertEqual(self.client.get("/api/access/permissions/page/").status_code, 401)
