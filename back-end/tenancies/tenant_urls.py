from django.urls import path

from tenancies import tenant_views as views

urlpatterns = [
    path("", views.MyInvitationsView.as_view(), name="tenant-invitations"),
    path("preview/", views.PreviewByTokenView.as_view(), name="tenant-invitation-preview-token"),
    path("accept/", views.AcceptByTokenView.as_view(), name="tenant-invitation-accept-token"),
    path("decline/", views.DeclineByTokenView.as_view(), name="tenant-invitation-decline-token"),
    path(
        "<int:invitation_id>/decline/",
        views.DeclineByIdView.as_view(),
        name="tenant-invitation-decline",
    ),
    path(
        "<int:invitation_id>/accept/",
        views.AcceptByIdView.as_view(),
        name="tenant-invitation-accept",
    ),
]
