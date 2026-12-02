from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from accounts.models import User
from accounts.services.shared.account_rules import has_role
from properties.models import Property
from providers.models import ServiceProvider
from providers.seeds.demo_providers import DEMO_PROVIDERS
from providers.services.create_provider import create_provider


class Command(BaseCommand):
    help = "Adds sample tradespeople for one landlord and links them to that landlord's properties."

    def add_arguments(self, parser):
        parser.add_argument("--owner-email", default="kimlongly33@gmail.com")

    def handle(self, *args, owner_email, **options):
        owner = User.objects.filter(email_normalized=owner_email.lower()).first()
        if owner is None or not has_role(owner, "LANDLORD"):
            raise CommandError(f"{owner_email} is not a landlord account.")
        properties = {
            place.property_name: place.pk
            for place in Property.objects.filter(
                owners__owner=owner, owners__valid_to__isnull=True, deleted_at__isnull=True
            )
        }
        added = 0
        for spec in DEMO_PROVIDERS:
            exists = ServiceProvider.objects.filter(
                owner=owner, business_name=spec.business_name, deleted_at__isnull=True
            ).exists()
            if exists:
                self.stdout.write(f"skip   {spec.business_name} (already there)")
                continue
            self._add(owner, spec, properties)
            added += 1
        self.stdout.write(self.style.SUCCESS(f"Added {added} tradespeople for {owner_email}."))

    @transaction.atomic
    def _add(self, owner, spec, properties):
        links = [
            {
                "property_id": properties[name],
                "is_recommended": name in spec.preferred,
                "contract_notes": spec.contract_notes,
            }
            for name in spec.properties
            if name in properties
        ]
        create_provider(
            actor=owner,
            fields={
                "business_name": spec.business_name,
                "contact_name": spec.contact_name,
                "phone_number": spec.phone_number,
                "email": spec.email,
                "address": spec.address,
                "description": spec.description,
                "category_codes": spec.categories,
                "properties": links,
            },
        )
        self.stdout.write(f"added  {spec.business_name} ({len(links)} properties)")
