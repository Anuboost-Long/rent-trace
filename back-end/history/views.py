from drf_spectacular.utils import extend_schema

from accounts.security.permissioned_view import PermissionedView
from common.pagination import PagePagination
from history import dtos, resources, services


def _validated(dto_class, data):
    serializer = dto_class(data=data)
    serializer.is_valid(raise_exception=True)
    return serializer.validated_data


class AuditLogView(PermissionedView):
    required_permissions = {"GET": "audit.view"}

    @extend_schema(
        operation_id="audit_log_list",
        parameters=[dtos.AuditQueryDto],
        responses=resources.AuditPageResource,
    )
    def get(self, request):
        query = _validated(dtos.AuditQueryDto, request.query_params)
        rows = services.list_audit_entries(
            q=query.get("q") or None,
            source=query.get("source"),
            user_id=query.get("user_id"),
        )
        paginator = PagePagination()
        page = paginator.paginate_queryset(rows, request, view=self)
        return paginator.get_paginated_response(resources.AuditEntryResource(page, many=True).data)
