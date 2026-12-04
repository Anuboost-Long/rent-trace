from django.core.files.storage import default_storage
from django.db import transaction

from documents.models import Document
from documents.services.shared.scope import find_document_I_uploaded
from documents.services.shared.uploads import check_document_upload, record_file, save_upload
from documents.services.shared.versions import add_version


def add_tenant_document_version(*, tenant, tenancy_id, document_id, fields, upload):
    mime_type, extension = check_document_upload(upload)
    key = save_upload(upload, f"documents/{document_id}", mime_type, extension)
    try:
        return _record(tenant, tenancy_id, document_id, fields, upload, key, mime_type)
    except Exception:
        default_storage.delete(key)
        raise


@transaction.atomic
def _record(tenant, tenancy_id, document_id, fields, upload, key, mime_type):
    document = find_document_I_uploaded(tenant, tenancy_id, document_id)
    add_version(
        document, tenant, fields, record_file(tenant, upload, key, mime_type), by_tenant=True
    )
    return Document.objects.with_versions().get(pk=document.pk)
