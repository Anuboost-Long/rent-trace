from datetime import UTC, date, datetime
from decimal import Decimal

from overview import services
from properties.models import PropertyUnit
from tenancies.models import Tenancy, TenancyTermChange
from tenancies.tests.base import TenancyApiTestCase

URL = "/api/landlord/overview/rent-timeline/"
TODAY = date(2026, 12, 15)


class RentTimelineTests(TenancyApiTestCase):
    def running_tenancy(self, status="ACTIVE", **fields):
        tenancy = self.new_tenancy(rent_amount="600.00", rent_frequency="WEEKLY")
        defaults = {"status": status, "start_date": date(2026, 11, 1), "end_date": None}
        Tenancy.objects.filter(pk=tenancy["id"]).update(**{**defaults, **fields})
        return tenancy

    def timeline(self, **kwargs):
        figures = services.get_rent_timeline(
            user=self.lou, months_back=2, months_forward=1, today=TODAY, **kwargs
        )
        return {row["month"]: row for row in figures["months"]}

    def test_turns_weekly_rent_into_a_month_and_counts_from_the_start_month(self):
        self.running_tenancy()

        months = self.timeline()

        self.assertEqual(sorted(months), ["2026-10", "2026-11", "2026-12", "2027-01"])
        self.assertEqual(months["2026-10"]["rent"], Decimal("0.00"))
        self.assertEqual(months["2026-11"]["rent"], Decimal("2600.00"))
        self.assertEqual(months["2026-12"]["tenancies"], 1)

    def test_a_part_month_counts_only_the_days_the_tenancy_runs(self):
        self.running_tenancy(start_date=date(2026, 11, 16))

        self.assertEqual(self.timeline()["2026-11"]["rent"], Decimal("1300.00"))

    def test_months_after_the_current_one_are_marked_as_a_forecast(self):
        self.running_tenancy()

        months = self.timeline()

        self.assertFalse(months["2026-12"]["is_forecast"])
        self.assertTrue(months["2027-01"]["is_forecast"])

    def test_an_applied_rent_change_moves_the_rent_from_the_month_it_was_agreed(self):
        tenancy = self.running_tenancy(rent_amount=Decimal("700.00"))
        TenancyTermChange.objects.create(
            tenancy_id=tenancy["id"],
            status="APPLIED",
            requires_approval=False,
            decided_at=datetime(2026, 12, 10, tzinfo=UTC),
            from_rent_amount=Decimal("600.00"),
            from_rent_frequency="WEEKLY",
            rent_amount=Decimal("700.00"),
            rent_frequency="WEEKLY",
        )

        months = self.timeline()

        self.assertEqual(months["2026-11"]["rent"], Decimal("2600.00"))
        self.assertEqual(months["2026-12"]["rent"], Decimal("3033.33"))

    def test_an_ended_tenancy_stops_counting_after_its_end_date(self):
        self.running_tenancy(status="ENDED", end_date=date(2026, 11, 30))

        months = self.timeline()

        self.assertEqual(months["2026-11"]["rent"], Decimal("2600.00"))
        self.assertEqual(months["2026-12"]["rent"], Decimal("0.00"))

    def test_drafts_are_left_out(self):
        self.running_tenancy(status="DRAFT")

        self.assertTrue(all(row["rent"] == 0 for row in self.timeline().values()))

    def test_only_the_landlords_own_tenancies_count(self):
        place = self.new_property(self.amy)
        unit = PropertyUnit.objects.create(
            property_id=place["id"], name="Flat 9", unit_type="APARTMENT"
        )
        self.as_user(self.amy)
        created = self.post(
            "/api/landlord/tenancies/",
            {
                "property_unit_id": unit.pk,
                "start_date": "2026-11-01",
                "rent_amount": "900.00",
                "rent_frequency": "WEEKLY",
            },
        )
        Tenancy.objects.filter(pk=created.data["id"]).update(status="ACTIVE")
        self.running_tenancy()

        self.assertEqual(self.timeline()["2026-11"]["rent"], Decimal("2600.00"))


class RentTimelineApiTests(TenancyApiTestCase):
    def test_a_landlord_gets_the_default_range_and_months_are_oldest_first(self):
        self.as_user(self.lou)

        response = self.client.get(URL)

        self.assertEqual(response.status_code, 200)
        months = [row["month"] for row in response.data["months"]]
        self.assertEqual(len(months), 15)
        self.assertEqual(months, sorted(months))

    def test_the_range_can_be_chosen_and_is_limited(self):
        self.as_user(self.lou)

        self.assertEqual(
            len(self.client.get(URL, {"months_back": 2, "months_forward": 0}).data["months"]), 3
        )
        self.assertEqual(self.client.get(URL, {"months_back": 99}).status_code, 400)

    def test_tenants_and_admins_cannot_use_it(self):
        self.as_user(self.tina)
        self.assertEqual(self.client.get(URL).status_code, 403)
        self.sign_in_as_admin(super_admin=True, email="boss@example.com")
        self.assertEqual(self.client.get(URL).status_code, 403)

    def test_needs_sign_in(self):
        self.client.credentials()
        self.assertEqual(self.client.get(URL).status_code, 401)
