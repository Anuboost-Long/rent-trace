from unittest import mock

from django.test import override_settings

from communications.tests.base import ContactRequestApiTestCase
from notifications.models import NotificationKind, PushDevice
from notifications.services.shared import notify

URL = "/api/notifications/devices/"
TOKEN = "ExponentPushToken[abc123]"


class PushDeviceTests(ContactRequestApiTestCase):
    def register(self, user, token=TOKEN, platform="IOS"):
        self.as_user(user)
        return self.post(URL, {"token": token, "platform": platform})

    def tell(self, person):
        with self.captureOnCommitCallbacks(execute=True):
            notify(
                [person],
                kind=NotificationKind.CONTACT_REQUEST_RECEIVED,
                title="New request",
                body="Someone asked",
                subject_id=7,
            )

    def test_registers_a_phone(self):
        response = self.register(self.lou)

        self.assertEqual(response.status_code, 201)
        self.assertEqual(PushDevice.objects.get(token=TOKEN).user, self.lou)

    def test_rejects_a_token_that_is_not_from_expo(self):
        response = self.register(self.lou, token="not-a-token")

        self.assertEqual(response.status_code, 400)
        self.assertIn("token", response.data)

    def test_rejects_an_unknown_platform(self):
        self.assertEqual(self.register(self.lou, platform="WINDOWS").status_code, 400)

    def test_requires_a_signed_in_person(self):
        self.client.credentials()

        self.assertEqual(
            self.client.post(URL, {"token": TOKEN, "platform": "IOS"}).status_code, 401
        )

    def test_registering_twice_keeps_one_row(self):
        self.register(self.lou)
        self.register(self.lou)

        self.assertEqual(PushDevice.objects.filter(token=TOKEN).count(), 1)

    def test_a_phone_moves_to_whoever_signs_in_next(self):
        self.register(self.lou)
        self.register(self.tina)

        self.assertEqual(PushDevice.objects.get(token=TOKEN).user, self.tina)

    def test_signing_out_stops_pushes_for_that_person_only(self):
        self.register(self.lou)
        self.register(self.tina, token="ExponentPushToken[other]")
        self.as_user(self.lou)

        response = self.client.delete(URL, {"token": TOKEN}, format="json")

        self.assertEqual(response.status_code, 204)
        self.assertEqual(PushDevice.objects.registered().count(), 1)
        self.assertEqual(PushDevice.objects.registered().get().user, self.tina)

    def test_cannot_unregister_someone_elses_phone(self):
        self.register(self.lou)
        self.as_user(self.tina)

        self.client.delete(URL, {"token": TOKEN}, format="json")

        self.assertEqual(PushDevice.objects.registered().count(), 1)

    @mock.patch("notifications.services.shared.push.expo_push.send", return_value=[])
    def test_a_notification_pushes_to_the_recipients_phones(self, send):
        self.register(self.lou)
        self.register(self.tina, token="ExponentPushToken[tina]")

        self.tell(self.lou)

        (messages,) = send.call_args.args
        self.assertEqual([m["to"] for m in messages], [TOKEN])
        self.assertEqual(
            (messages[0]["title"], messages[0]["body"]), ("New request", "Someone asked")
        )
        self.assertEqual(messages[0]["data"]["kind"], "CONTACT_REQUEST_RECEIVED")
        self.assertEqual(messages[0]["data"]["subject_id"], 7)

    @mock.patch("notifications.services.shared.push.expo_push.send")
    def test_no_phone_means_no_push_call(self, send):
        self.tell(self.lou)

        send.assert_not_called()

    @mock.patch("notifications.services.shared.push.expo_push.send")
    def test_nothing_is_sent_before_the_action_commits(self, send):
        self.register(self.lou)

        notify(
            [self.lou],
            kind=NotificationKind.CONTACT_REQUEST_RECEIVED,
            title="x",
            body="y",
        )

        send.assert_not_called()

    @mock.patch(
        "notifications.services.shared.push.expo_push.send",
        return_value=[{"status": "error", "details": {"error": "DeviceNotRegistered"}}],
    )
    def test_a_token_expo_calls_dead_is_removed(self, _send):
        self.register(self.lou)

        self.tell(self.lou)

        self.assertFalse(PushDevice.objects.registered().exists())

    @mock.patch("notifications.integrations.expo_push.requests.post", side_effect=OSError("down"))
    def test_an_expo_outage_does_not_break_the_action(self, _post):
        self.register(self.lou)

        self.tell(self.lou)

        self.assertTrue(PushDevice.objects.registered().exists())

    @override_settings(EXPO_ACCESS_TOKEN="secret")
    @mock.patch("notifications.integrations.expo_push.requests.post")
    def test_sends_the_access_token_when_one_is_set(self, post):
        post.return_value.json.return_value = {"data": []}
        self.register(self.lou)

        self.tell(self.lou)

        self.assertEqual(post.call_args.kwargs["headers"]["Authorization"], "Bearer secret")
