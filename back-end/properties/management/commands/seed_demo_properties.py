import tempfile
import urllib.request
from pathlib import Path

from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from accounts.models import User
from accounts.services.shared.account_rules import has_role
from properties.models import Property, PropertyFileKind
from properties.seeds import demo_properties as demo
from properties.services.add_property_file import add_property_file
from properties.services.change_listing_status import change_listing_status
from properties.services.create_property import create_property
from properties.services.create_unit import create_unit

CACHE = Path(tempfile.gettempdir()) / "renttrace-demo-photos"
ROOM_CAPTION = {
    "living": "Living area",
    "kitchen": "Kitchen",
    "bedroom": "Bedroom",
    "bathroom": "Bathroom",
}
ROOM_POOL = {
    "living": demo.LIVING,
    "kitchen": demo.KITCHEN,
    "bedroom": demo.BEDROOM,
    "bathroom": demo.BATHROOM,
}


def download(photo_id):
    CACHE.mkdir(exist_ok=True)
    target = CACHE / f"{photo_id}.jpg"
    if not target.exists():
        request = urllib.request.Request(
            demo.PHOTO_URL.format(id=photo_id), headers={"User-Agent": "Mozilla/5.0"}
        )
        with urllib.request.urlopen(request, timeout=30) as response:  # noqa: S310
            target.write_bytes(response.read())
    return target.read_bytes()


def photos_for(spec, position):
    """The front of the building first (it becomes the cover), then one picture per room."""
    chosen = [(photo_id, "Front of the property") for photo_id in spec.exteriors]
    for step, room in enumerate(spec.rooms):
        pool = ROOM_POOL[room]
        chosen.append((pool[(position + step) % len(pool)], ROOM_CAPTION[room]))
    return chosen


class Command(BaseCommand):
    help = "Adds sample properties with units and photos, all owned by one landlord."

    def add_arguments(self, parser):
        parser.add_argument("--owner-email", default="kimlongly33@gmail.com")

    def handle(self, *args, owner_email, **options):
        owner = User.objects.filter(email_normalized=owner_email.lower()).first()
        if owner is None or not has_role(owner, "LANDLORD"):
            raise CommandError(f"{owner_email} is not a landlord account.")
        added = 0
        for position, spec in enumerate(demo.DEMO_PROPERTIES):
            if Property.objects.filter(property_name=spec.name, deleted_at__isnull=True).exists():
                self.stdout.write(f"skip   {spec.name} (already there)")
                continue
            self._add(owner, spec, position)
            added += 1
        self.stdout.write(self.style.SUCCESS(f"Added {added} properties for {owner_email}."))

    @transaction.atomic
    def _add(self, owner, spec, position):
        created = create_property(
            actor=owner,
            owner_id=owner.pk,
            fields={
                "property_name": spec.name,
                "address_line_1": spec.address,
                "suburb": spec.suburb,
                "state": spec.state,
                "postcode": spec.postcode,
                "property_type": spec.property_type,
                "public_description": spec.description,
            },
        )
        for unit in spec.units:
            create_unit(
                actor=owner,
                property_id=created.pk,
                owned_by=owner,
                fields={
                    "name": unit.name,
                    "unit_number": unit.unit_number,
                    "unit_type": unit.unit_type,
                    "description": unit.description,
                    "is_public": True,
                    "rent_amount": unit.rent,
                    "rent_frequency": "WEEKLY",
                    "max_occupants": unit.max_occupants,
                },
            )
        for number, (photo_id, caption) in enumerate(photos_for(spec, position), start=1):
            upload = SimpleUploadedFile(
                f"{spec.name.lower().replace(' ', '-')}-{number}.jpg",
                download(photo_id),
                content_type="image/jpeg",
            )
            add_property_file(
                actor=owner,
                property_id=created.pk,
                upload=upload,
                kind=PropertyFileKind.PHOTO,
                caption=caption,
                owned_by=owner,
            )
        if spec.listing != "DRAFT":
            change_listing_status(
                actor=owner,
                property_id=created.pk,
                listing_status=spec.listing,
                owned_by=owner,
            )
        self.stdout.write(f"added  {spec.name}")
