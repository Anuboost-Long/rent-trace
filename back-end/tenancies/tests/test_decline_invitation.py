from accounts.models import User
from notifications.models import Notification
from tenancies.models import TenancyInvitation, TenancyParty
from tenancies.tests.base import LANDLORD_URL, TENANT_URL, TenancyApiTestCase


class DeclineInvitationTests(TenancyApiTestCase):
    def setUp(self):
        super().setUp()
        self.tenancy = self.new_tenancy()
        self.invite(self.tenancy, email="tina@example.com")
        self.token = self.invitation_token()
        self.invitation = TenancyInvitation.objects.get()
        self.as_user(self.tina)

    def decline(self, token=None):
        return self.post(f"{TENANT_URL}decline/", {"token": token or self.token})

    def test_the_invited_tenant_declines_with_the_link(self):
        response = self.decline()

        self.assertEqual(response.status_code, 200, response.data)
        stored = TenancyInvitation.objects.get()
        self.assertEqual((stored.invitee_declined_by, stored.accepted_at), (self.tina, None))
        self.assertIsNotNone(stored.revoked_at)
        self.assertFalse(TenancyParty.objects.exists())

    def test_the_invited_tenant_declines_from_their_list(self):
        response = self.post(f"{TENANT_URL}{self.invitation.pk}/decline/")

        self.assertEqual(response.status_code, 200, response.data)
        self.assertIsNotNone(TenancyInvitation.objects.get().invitee_declined_at)

    def test_it_disappears_from_their_list_and_cannot_be_accepted(self):
        self.decline()

        self.assertEqual(self.client.get(TENANT_URL).data, [])
        self.assertEqual(self.post(f"{TENANT_URL}accept/", {"token": self.token}).status_code, 400)

    def test_the_landlord_sees_it_as_declined_and_can_invite_again(self):
        self.decline()
        self.as_user(self.lou)

        listed = self.client.get(f"{LANDLORD_URL}{self.tenancy['id']}/").data["invitations"]

        self.assertEqual([row["status"] for row in listed], ["DECLINED"])
        self.assertEqual(self.invite(self.tenancy, email="tina@example.com").status_code, 201)

    def test_whoever_sent_it_is_told(self):
        self.decline()

        told = Notification.objects.get(kind="TENANCY_INVITATION_DECLINED")
        self.assertEqual(
            (told.recipient, told.subject_id), (self.invitation.created_by, self.tenancy["id"])
        )

    def test_a_forwarded_link_cannot_be_declined_by_someone_else(self):
        other = self.make_user("other@example.com", "TENANT")
        self.as_user(other)

        self.assertEqual(self.decline().status_code, 400)
        self.assertIsNone(TenancyInvitation.objects.get().invitee_declined_at)

    def test_an_unverified_email_cannot_decline(self):
        User.objects.filter(pk=self.tina.pk).update(email_verified_at=None)

        self.assertEqual(self.decline().status_code, 400)

    def test_an_unknown_link_is_refused(self):
        self.assertEqual(self.decline("nope").status_code, 400)

    def test_someone_who_has_already_joined_cannot_decline(self):
        self.post(f"{TENANT_URL}accept/", {"token": self.token})

        self.assertEqual(self.decline().status_code, 400)
        self.assertEqual(TenancyParty.objects.count(), 1)
