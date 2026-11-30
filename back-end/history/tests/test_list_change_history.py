from history.models import BusinessChangeHistory
from tenancies.tests.base import TenancyApiTestCase

URL = "/api/admin/change-history/"
PROPERTIES = "/api/landlord/properties/"


class ListChangeHistoryTests(TenancyApiTestCase):
    def edit_property(self, name="Smith House"):
        self.as_user(self.lou)
        return self.client.patch(
            f"{PROPERTIES}{self.unit.property.pk}/", {"property_name": name}, format="json"
        )

    def test_an_admin_reads_what_changed_and_who_did_it(self):
        self.edit_property()
        self.sign_in_as_admin(email="boss@example.com")

        response = self.client.get(URL)

        self.assertEqual(response.status_code, 200, response.data)
        row = response.data["results"][0]
        self.assertEqual(
            (row["entity"], row["entity_id"], row["entity_label"]),
            ("property", self.unit.property.pk, "Smith House"),
        )
        self.assertEqual(row["action"], "UPDATE_PROPERTY")
        self.assertEqual(row["after_values"], {"property_name": "Smith House"})
        self.lou.refresh_from_db()
        self.assertEqual(row["actor_name"], f"{self.lou.first_name} {self.lou.last_name}")
        self.assertIsNone(row["on_behalf_of_name"])

    def test_newest_first_and_paged(self):
        self.edit_property("One")
        self.edit_property("Two")
        self.sign_in_as_admin(email="boss@example.com")

        response = self.client.get(URL)

        self.assertEqual(response.data["count"], 2)
        self.assertEqual(response.data["results"][0]["after_values"]["property_name"], "Two")

    def test_it_can_be_narrowed_to_one_record(self):
        self.edit_property()
        self.sign_in_as_admin(email="boss@example.com")

        mine = self.client.get(f"{URL}?entity=property&entity_id={self.unit.property.pk}")
        other = self.client.get(f"{URL}?entity=tenancy")

        self.assertEqual(mine.data["count"], 1)
        self.assertEqual(other.data["count"], 0)

    def test_an_entity_id_without_a_kind_is_refused(self):
        self.sign_in_as_admin(email="boss@example.com")

        self.assertEqual(self.client.get(f"{URL}?entity_id=3").status_code, 400)

    def test_a_landlord_and_a_tenant_get_403(self):
        self.edit_property()
        self.assertEqual(self.client.get(URL).status_code, 403)
        self.as_user(self.tina)
        self.assertEqual(self.client.get(URL).status_code, 403)

    def test_reading_writes_nothing(self):
        self.edit_property()
        before = BusinessChangeHistory.objects.count()
        self.sign_in_as_admin(email="boss@example.com")

        self.client.get(URL)

        self.assertEqual(BusinessChangeHistory.objects.count(), before)
