from drf_spectacular.utils import extend_schema

from accounts.security.permissioned_view import PermissionedView
from common.pagination import PagePagination
from history import dtos, resources, services
from tenancies.views import validated


class AdminChangeHistoryView(PermissionedView):
    required_permissions = {"GET": "history.view"}

    @extend_schema(
        operation_id="admin_change_history_list",
        parameters=[dtos.ChangeHistoryQueryDto],
        responses=resources.ChangePageResource,
    )
    def get(self, request):
        query = validated(dtos.ChangeHistoryQueryDto, request.query_params)
        rows = services.list_change_history(
            entity=query.get("entity"), entity_id=query.get("entity_id")
        )
        paginator = PagePagination()
        page = paginator.paginate_queryset(rows, request, view=self)
        return paginator.get_paginated_response(resources.ChangeEntryResource(page, many=True).data)
