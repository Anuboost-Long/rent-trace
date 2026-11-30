from documents.tests.base import DocumentApiTestCase
from notifications.models import Notification


class TenantAddVersionTests(DocumentApiTestCase):
    def upload(self, user=None, **extra):
        self.as_user(user or self.tina)
        fields = {
            "document_type": "RECEIPT",
            "title": "Plumber receipt",
            "file": self.pdf(),
            **extra,
        }
        return self.client.post(self.tenant_url, fields, format="multipart")

    def new_version(self, document, user=None, tenancy_id=None, title="Corrected receipt"):
        self.as_user(user or self.tina)
        url = f"/api/tenant/tenancies/{tenancy_id or self.tenancy['id']}/documents/{document['id']}/versions/"
        return self.client.post(
            url, {"title": title, "file": self.pdf("v2.pdf")}, format="multipart"
        )

    def test_a_tenant_adds_a_version_and_it_becomes_current(self):
        document = self.upload().data

        response = self.new_version(document)

        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual([v["version_no"] for v in response.data["versions"]], [1, 2])
        newest = max(response.data["versions"], key=lambda v: v["version_no"])
        self.assertEqual(response.data["current_version_id"], newest["id"])
        self.assertEqual(response.data["created_by_id"], self.tina.pk)
        self.assertEqual(newest["title"], "Corrected receipt")

    def test_the_landlord_is_told_about_the_new_version(self):
        document = self.upload().data
        Notification.objects.all().delete()

        self.new_version(document)

        self.assertEqual(Notification.objects.get(kind="DOCUMENT_ADDED").recipient, self.lou)

    def test_a_housemate_cannot_add_a_version_to_someone_elses_paper(self):
        self.add_tenant(self.tenancy["id"], self.sam)
        document = self.upload().data

        self.assertEqual(self.new_version(document, user=self.sam).status_code, 404)

    def test_a_paper_the_landlord_published_is_not_the_tenants_to_change(self):
        document = self.published()

        self.assertEqual(self.new_version(document).status_code, 404)

    def test_someone_outside_the_tenancy_gets_a_404(self):
        document = self.upload().data

        self.assertEqual(self.new_version(document, user=self.sam).status_code, 404)

    def test_a_wrong_file_type_is_refused_and_nothing_is_added(self):
        document = self.upload().data
        self.as_user(self.tina)
        url = f"{self.tenant_url}{document['id']}/versions/"

        response = self.client.post(
            url, {"title": "Bad", "file": self.pdf("x.exe", b"MZ")}, format="multipart"
        )

        self.assertEqual(response.status_code, 400)
        self.as_user(self.tina)
        listed = self.client.get(self.tenant_url).data
        self.assertEqual(len(listed[0]["versions"]), 1)
