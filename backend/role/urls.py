from django.urls import path
from role.views import (
    RoleCreateView, RoleDeleteView, RoleListView, RoleUpdateView,
    RoleDetailsView, RemoveRolePermissionDeleteView, PermissionListView,
)
from role import api_views

urlpatterns = [
    # ── Template views ────────────────────────────────────────────────────
    path('roles-index', RoleListView.as_view(), name="role-list"),
    path('role-create/', RoleCreateView.as_view(), name="role-create"),
    path('update-role/<int:pk>/', RoleUpdateView.as_view(), name="role-update"),
    path('role-details/<int:pk>/', RoleDetailsView.as_view(), name="role-details"),
    path('create-role/<int:pk>/', RoleDeleteView.as_view(), name="role-delete"),
    path('remove-role-permission/<int:pk>/<int:role_pk>/', RemoveRolePermissionDeleteView.as_view(), name="remove-role-permission"),
    path('permissions/', PermissionListView.as_view(), name="permission-list"),

    # ── REST API ──────────────────────────────────────────────────────────
    path('api/roles/', api_views.RoleListCreateAPIView.as_view(), name='api-role-list'),
    path('api/roles/<int:pk>/', api_views.RoleDetailAPIView.as_view(), name='api-role-detail'),
    path('api/roles/<int:pk>/permissions/add/', api_views.RolePermissionAddAPIView.as_view(), name='api-role-perm-add'),
    path('api/roles/<int:pk>/permissions/<int:perm_pk>/remove/', api_views.RolePermissionRemoveAPIView.as_view(), name='api-role-perm-remove'),
    path('api/permissions/', api_views.PermissionListAPIView.as_view(), name='api-permission-list'),
]