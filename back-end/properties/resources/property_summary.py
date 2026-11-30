from rest_framework import serializers

from properties.models import OccupancyStatus, Property, PropertyFileKind
from properties.resources.owner import OwnerOptionResource


class PropertySummaryResource(serializers.ModelSerializer):
    owner = serializers.SerializerMethodField()
    unit_count = serializers.IntegerField()
    occupied_unit_count = serializers.SerializerMethodField()
    cover_file_id = serializers.SerializerMethodField()

    class Meta:
        model = Property
        fields = [
            "id",
            "property_name",
            "address_line_1",
            "address_line_2",
            "suburb",
            "state",
            "postcode",
            "country",
            "property_type",
            "property_status",
            "listing_status",
            "owner",
            "unit_count",
            "occupied_unit_count",
            "cover_file_id",
            "created_at",
        ]

    def get_owner(self, property_) -> dict | None:
        primary = next((o for o in property_.current_owners if o.is_primary_owner), None)
        return OwnerOptionResource(primary.owner).data if primary else None

    def get_occupied_unit_count(self, property_) -> int:
        units = getattr(property_, "active_units", [])
        return sum(1 for unit in units if unit.occupancy_status == OccupancyStatus.OCCUPIED)

    def get_cover_file_id(self, property_) -> int | None:
        """The property's cover photo, else its first photo; null when it has none."""
        photos = [
            entry
            for entry in getattr(property_, "active_files", [])
            if entry.property_unit_id is None and entry.kind == PropertyFileKind.PHOTO
        ]
        chosen = next((entry for entry in photos if entry.is_cover), photos[0] if photos else None)
        return chosen.id if chosen else None
