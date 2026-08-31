from django.urls import path
from enrollment import api_views
from enrollment.views import *

urlpatterns = [
    # ── REST API (used by React frontend) ─────────────────────────────────
    path("enrollments/", api_views.CourseEnrollmentListAPIView.as_view(), name="api-enrollment-list"),
    path("enrollments/create/", api_views.CourseEnrollmentCreateAPIView.as_view(), name="api-enrollment-create"),
    path("admin/enrollments/", api_views.AdminEnrollmentListAPIView.as_view(), name="api-admin-enrollment-list"),
    path("enrollments/<int:pk>/complete/", api_views.CompleteEnrollmentAPIView.as_view(), name="api-enrollment-complete"),
    path("facilitator/students/", api_views.FacilitatorStudentsAPIView.as_view(), name="api-facilitator-students"),
    path("facilitator/enrollments/<int:pk>/complete/", api_views.FacilitatorMarkStudentCompleteAPIView.as_view(), name="api-facilitator-mark-complete"),
    path("facilitator/enrollments/<int:pk>/remove/", api_views.FacilitatorRemoveStudentAPIView.as_view(), name="api-facilitator-remove-student"),

    # ── Django template views ──────────────────────────────────────────────
    path("template/enrollments/", CourseEnrollmentListView.as_view(), name="course_enrollment_list"),
    path("template/enrollments/create/", CourseEnrollmentCreateView.as_view(), name="course_enrollment_create"),
    path("template/enrollments/<int:pk>/", CourseEnrollmentDetailView.as_view(), name="course_enrollment_detail"),
    path("template/enrollments/<int:pk>/update/", CourseEnrollmentUpdateView.as_view(), name="course_enrollment_update"),
    path("template/enrollments/<int:pk>/delete/", CourseEnrollmentDeleteView.as_view(), name="course_enrollment_delete"),
    path("template/courses/<int:pk>/enroll/", CourseEnrollModalView.as_view(), name="course_enroll_modal"),
]
