from rest_framework.exceptions import NotFound

from documents.models import DocumentVersion

NOT_FOUND = "No document version waiting for an answer with this id."


def versions_with_confirmation():
    return DocumentVersion.objects.filter(
        confirmation_request__isnull=False, document__deleted_at__isnull=True
    ).select_related("document__property_unit__property", "document__tenancy")


def find_version(versions, version_id):
    found = versions.filter(pk=version_id).first()
    if found is None:
        raise NotFound(NOT_FOUND)
    return found
