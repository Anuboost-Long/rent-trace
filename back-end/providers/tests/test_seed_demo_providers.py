from io import StringIO
from unittest.mock import patch

from django.core.management import call_command
from django.core.management.base import CommandError

from properties.management.commands import seed_demo_properties
from properties.seeds.demo_properties import DEMO_PROPERTIES
from properties.tests.test_property_files_api import JPEG, FilesTestCase
from providers.models import PropertyServiceProvider, ServiceProvider
from providers.seeds.demo_providers import DEMO_PROVIDERS


class SeedDemoProvidersTests(FilesTestCase):
    def seed(self, **options):
        with patch.object(seed_demo_properties, "download", return_value=JPEG):
            call_command("seed_demo_properties", stdout=StringIO(), owner_email=self.lou.email)
        call_command("seed_demo_providers", stdout=StringIO(), **options)

    def test_every_property_name_a_tradesperson_serves_exists_in_the_property_seed(self):
        names = {spec.name for spec in DEMO_PROPERTIES}

        for provider in DEMO_PROVIDERS:
            self.assertLessEqual(set(provider.properties), names, provider.business_name)
            self.assertLessEqual(set(provider.preferred), set(provider.properties))

    def test_the_tradespeople_belong_to_the_one_landlord_and_serve_their_properties(self):
        self.seed(owner_email=self.lou.email)

        owners = ServiceProvider.objects.values_list("owner_id", flat=True).distinct()
        self.assertEqual(list(owners), [self.lou.pk])
        self.assertEqual(ServiceProvider.objects.count(), len(DEMO_PROVIDERS))
        self.assertTrue(PropertyServiceProvider.objects.filter(is_recommended=True).exists())

    def test_running_it_twice_adds_nothing_new(self):
        self.seed(owner_email=self.lou.email)
        self.seed(owner_email=self.lou.email)

        self.assertEqual(ServiceProvider.objects.count(), len(DEMO_PROVIDERS))

    def test_it_refuses_an_account_that_is_not_a_landlord(self):
        with self.assertRaises(CommandError):
            call_command("seed_demo_providers", stdout=StringIO(), owner_email="nobody@example.com")
