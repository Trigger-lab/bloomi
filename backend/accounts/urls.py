# accounts/urls.py
from django.urls import path
from . import api_views
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    # ── API ENDPOINTS (React frontend) ────────────────────────────────────
    path('api/register/', api_views.RegisterAPIView.as_view(), name='api-register'),
    path('api/login/', api_views.LoginAPIView.as_view(), name='api-login'),
    path('api/logout/', api_views.LogoutAPIView.as_view(), name='api-logout'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='api-token-refresh'),
    path('api/users/', api_views.UserListAPIView.as_view(), name='api-user-list'),
    path('api/users/<int:pk>/', api_views.UserDetailAPIView.as_view(), name='api-user-detail'),
    path('api/users/<int:pk>/toggle-active/', api_views.UserToggleActiveAPIView.as_view(), name='api-user-toggle-active'),
    path('api/users/profile/', api_views.UserProfileAPIView.as_view(), name='api-user-profile'),
    path('api/users/change-password/', api_views.PasswordChangeAPIView.as_view(), name='api-change-password'),
    path('api/users/reset-password/', api_views.PasswordResetAPIView.as_view(), name='api-reset-password'),
    path('api/facilitator-profile/update/<int:pk>/', api_views.FacilitatorProfileUpdateAPIView.as_view(), name='api-facilitator-profile-update'),
    path('api/profession/add/', api_views.ProfessionAddAPIView.as_view(), name='api-profession-add'),
    path('api/qualification/add/', api_views.QualificationAddAPIView.as_view(), name='api-qualification-add'),
    path('api/admin/stats/', api_views.AdminStatsAPIView.as_view(), name='api-admin-stats'),
    path('api/users/<int:pk>/assign-role/', api_views.UserAssignRoleAPIView.as_view(), name='api-user-assign-role'),
    path('api/my-instructor-profile/', api_views.MyInstructorProfileAPIView.as_view(), name='api-my-instructor-profile'),
    path('api/instructor/<int:pk>/profile/', api_views.PublicInstructorProfileAPIView.as_view(), name='api-public-instructor-profile'),
    path('api/qualification/<int:pk>/delete/', api_views.QualificationDeleteAPIView.as_view(), name='api-qualification-delete'),
    path('api/dashboard/', api_views.DashboardAPIView.as_view(), name='api-dashboard'),
    path('api/analytics/', api_views.AnalyticsAPIView.as_view(), name='api-analytics'),

    # ── Admin Verification & User Management ──────────────────────────────
    path('api/admin/pending-verifications/', api_views.PendingVerificationsAPIView.as_view(), name='api-pending-verifications'),
    path('api/admin/users/<int:user_id>/verify/', api_views.VerifyUserAPIView.as_view(), name='api-verify-user'),
    path('api/admin/users/<int:user_id>/reject/', api_views.RejectUserAPIView.as_view(), name='api-reject-user'),
    path('api/admin/users/create/', api_views.AdminCreateUserAPIView.as_view(), name='api-admin-create-user'),
    path('api/admin/users/<int:user_id>/delete/', api_views.AdminDeleteUserAPIView.as_view(), name='api-admin-delete-user'),
]