from io import StringIO
from unittest.mock import patch

from django.core.management import call_command
from django.core.management.base import CommandError

from properties.management.commands import seed_demo_properties
from properties.models import Property, PropertyFile, PropertyOwner, PropertyUnit
from properties.seeds.demo_properties import DEMO_PROPERTIES
from properties.tests.test_property_files_api import JPEG, FilesTestCase


class SeedDemoPropertiesTests(FilesTestCase):
    def seed(self, **options):
        with patch.object(seed_demo_properties, "download", return_value=JPEG):
            call_command("seed_demo_properties", stdout=StringIO(), **options)

    def test_every_property_belongs_to_the_one_landlord(self):
        self.seed(owner_email=self.lou.email)

        owners = PropertyOwner.objects.values_list("owner_id", flat=True).distinct()
        self.assertEqual(list(owners), [self.lou.pk])
        self.assertEqual(Property.objects.count(), len(DEMO_PROPERTIES))

    def test_each_property_has_units_a_cover_photo_and_a_listing(self):
        self.seed(owner_email=self.lou.email)

        for place in Property.objects.all():
            self.assertTrue(PropertyUnit.objects.filter(property=place).exists())
            self.assertEqual(PropertyFile.objects.filter(property=place, is_cover=True).count(), 1)
        self.assertTrue(Property.objects.filter(listing_status="AVAILABLE").exists())

    def test_running_it_twice_adds_nothing_new(self):
        self.seed(owner_email=self.lou.email)
        self.seed(owner_email=self.lou.email)

        self.assertEqual(Property.objects.count(), len(DEMO_PROPERTIES))

    def test_it_refuses_an_account_that_is_not_a_landlord(self):
        with self.assertRaises(CommandError):
            self.seed(owner_email="nobody@example.com")
