import re

from rest_framework import serializers

from providers.dtos.provider_property_link import ProviderPropertyLinkDto

PHONE_CHARACTERS = re.compile(r"^\+?[\d\s()\-]+$")
BAD_PHONE = (
    "Enter a phone number using digits, spaces, +, brackets or dashes, such as 0400 123 456."
)


def check_phone_number(value):
    """A phone number a tenant can dial: 6 to 15 digits, with optional + ( ) - and spaces."""
    if not value:
        return value
    digits = re.sub(r"\D", "", value)
    if not PHONE_CHARACTERS.match(value) or not 6 <= len(digits) <= 15:
        raise serializers.ValidationError(BAD_PHONE)
    return value.strip()


class ProviderFieldsDto(serializers.Serializer):
    business_name = serializers.CharField(max_length=200)
    contact_name = serializers.CharField(
        max_length=150, required=False, allow_null=True, allow_blank=True
    )
    phone_number = serializers.CharField(
        max_length=30,
        required=False,
        allow_null=True,
        allow_blank=True,
        validators=[check_phone_number],
    )
    email = serializers.EmailField(
        max_length=255, required=False, allow_null=True, allow_blank=True
    )
    website = serializers.URLField(
        max_length=500, required=False, allow_null=True, allow_blank=True
    )
    address = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    description = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    category_codes = serializers.ListField(
        child=serializers.CharField(max_length=50),
        required=False,
        help_text="Codes from the service categories list, such as PLUMBING.",
    )
    properties = ProviderPropertyLinkDto(
        many=True,
        required=False,
        help_text="The landlord's properties this provider serves, and whether they are preferred.",
    )
