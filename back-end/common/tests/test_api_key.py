from django.core.exceptions import ImproperlyConfigured
from django.test import SimpleTestCase, override_settings

from accounts.tests.base import TEST_API_KEY, AuthApiTestCase
from common.api_keys import parse_client_keys

SIGNING_KEY_URL = "/api/auth/signing-key/"


class ApiKeyTests(AuthApiTestCase):
    def test_a_request_without_the_key_is_rejected(self):
        del self.client.defaults["HTTP_X_API_KEY"]

        response = self.client.get(SIGNING_KEY_URL)

        self.assertEqual(response.status_code, 401)
        self.assertEqual(
            response.json(),
            {"detail": "A valid API key is required.", "code": "invalid_api_key"},
        )

    def test_a_wrong_key_is_rejected(self):
        self.client.defaults["HTTP_X_API_KEY"] = TEST_API_KEY + "x"

        self.assertEqual(self.client.get(SIGNING_KEY_URL).status_code, 401)

    def test_the_right_key_lets_the_request_through(self):
        self.assertEqual(self.client.get(SIGNING_KEY_URL).status_code, 200)

    def test_a_valid_sign_in_token_is_not_enough_without_the_key(self):
        self.verified_user()
        self.authorize(self.sign_in().data["access_token"])
        del self.client.defaults["HTTP_X_API_KEY"]

        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)

    def test_public_sign_in_needs_the_key_too(self):
        del self.client.defaults["HTTP_X_API_KEY"]

        response = self.post("/api/auth/sign-in/", {"email": "a@example.com", "password": "x"})

        self.assertEqual(response.status_code, 401)

    @override_settings(API_KEY="")
    def test_with_no_key_configured_nothing_gets_through(self):
        self.client.defaults["HTTP_X_API_KEY"] = ""

        self.assertEqual(self.client.get(SIGNING_KEY_URL).status_code, 401)

    def test_the_api_docs_pages_stay_open(self):
        del self.client.defaults["HTTP_X_API_KEY"]

        self.assertEqual(self.client.get("/api/docs/").status_code, 200)

    def test_rejected_requests_are_logged_without_the_key(self):
        self.client.defaults["HTTP_X_API_KEY"] = "secret-attempt"

        with self.assertLogs("renttrace.requests", "WARNING") as logs:
            self.client.get(SIGNING_KEY_URL)

        self.assertNotIn("secret-attempt", logs.records[0].getMessage())
        self.assertIn("401", logs.records[0].getMessage())


@override_settings(API_CLIENT_KEYS={"web": "web-key", "mobile": "mobile-key"})
class ClientKeyTests(AuthApiTestCase):
    def get_with(self, key):
        self.client.defaults["HTTP_X_API_KEY"] = key
        return self.client.get(SIGNING_KEY_URL)

    def test_each_listed_client_key_is_accepted(self):
        self.assertEqual(self.get_with("web-key").status_code, 200)
        self.assertEqual(self.get_with("mobile-key").status_code, 200)

    def test_the_original_api_key_still_works_beside_them(self):
        self.assertEqual(self.get_with(TEST_API_KEY).status_code, 200)

    def test_a_key_that_is_not_listed_is_rejected(self):
        self.assertEqual(self.get_with("web-key" + "x").status_code, 401)
        self.assertEqual(self.get_with("").status_code, 401)

    def test_removing_one_client_key_revokes_only_that_client(self):
        with override_settings(API_CLIENT_KEYS={"web": "web-key"}):
            self.assertEqual(self.get_with("mobile-key").status_code, 401)
            self.assertEqual(self.get_with("web-key").status_code, 200)

    def test_the_request_log_names_the_client_but_never_the_key(self):
        self.client.defaults["HTTP_X_API_KEY"] = "mobile-key"

        with self.assertLogs("renttrace.requests", "INFO") as logs:
            self.client.get(SIGNING_KEY_URL)

        line = logs.records[0].getMessage()
        self.assertIn("client=mobile", line)
        self.assertNotIn("mobile-key", line)

    def test_a_rejected_request_logs_no_client(self):
        self.client.defaults["HTTP_X_API_KEY"] = "nope"

        with self.assertLogs("renttrace.requests", "WARNING") as logs:
            self.client.get(SIGNING_KEY_URL)

        self.assertIn("client=-", logs.records[0].getMessage())

    @override_settings(API_KEY="")
    def test_client_keys_alone_are_enough(self):
        self.assertEqual(self.get_with("web-key").status_code, 200)


class ParseClientKeysTests(SimpleTestCase):
    def test_names_and_keys_are_split_and_blank_is_empty(self):
        self.assertEqual(
            parse_client_keys(" web:abc , mobile:def:ghi "), {"web": "abc", "mobile": "def:ghi"}
        )
        self.assertEqual(parse_client_keys(""), {})

    def test_malformed_entries_are_refused(self):
        for raw in ("abc", "web:", ":abc", "Web:abc", "we b:abc"):
            with self.assertRaises(ImproperlyConfigured, msg=raw):
                parse_client_keys(raw)

    def test_a_repeated_name_or_key_is_refused(self):
        for raw in ("web:a,web:b", "web:a,mobile:a"):
            with self.assertRaises(ImproperlyConfigured, msg=raw):
                parse_client_keys(raw)


class ApiKeyCheckTests(SimpleTestCase):
    def warnings(self):
        from accounts.security.checks import api_key_is_set

        return [warning.id for warning in api_key_is_set(None)]

    @override_settings(API_KEY="", API_CLIENT_KEYS={})
    def test_no_key_at_all_is_a_warning(self):
        self.assertEqual(self.warnings(), ["accounts.W002"])

    @override_settings(API_KEY="", API_CLIENT_KEYS={"web": "abc"})
    def test_a_client_key_alone_is_enough(self):
        self.assertEqual(self.warnings(), [])

    @override_settings(API_KEY="abc", API_CLIENT_KEYS={})
    def test_the_original_key_alone_is_enough(self):
        self.assertEqual(self.warnings(), [])
