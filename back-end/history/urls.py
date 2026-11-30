from django.urls import path

from history import views

urlpatterns = [
    path("", views.AdminChangeHistoryView.as_view(), name="admin-change-history"),
]
