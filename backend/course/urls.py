from django.urls import path
from .views import *
from . import api_views

urlpatterns = [
    # ── REST API (used by React frontend) ─────────────────────────────────
    path("courses/", api_views.CourseListAPIView.as_view(), name="api-course-list"),
    path("courses/add/", api_views.CourseCreateAPIView.as_view(), name="api-course-add"),
    path("courses/submit/", api_views.FacilitatorCourseSubmitAPIView.as_view(), name="api-course-submit"),
    path("courses/my/", api_views.FacilitatorMyCoursesAPIView.as_view(), name="api-my-courses"),
    path("courses/<int:pk>/", api_views.CourseDetailAPIView.as_view(), name="api-course-detail"),
    path("courses/<int:pk>/update/", api_views.CourseUpdateAPIView.as_view(), name="api-course-update"),
    path("courses/<int:pk>/toggle/", api_views.CourseToggleActiveAPIView.as_view(), name="api-course-toggle"),
    path("courses/<int:pk>/facilitator-edit/", api_views.FacilitatorCourseUpdateAPIView.as_view(), name="api-course-facilitator-edit"),
    path("admin/courses/", api_views.AdminCourseListAPIView.as_view(), name="api-admin-course-list"),
    path("admin/courses/<int:pk>/approve/", api_views.AdminApproveCourseAPIView.as_view(), name="api-admin-approve-course"),
    path("admin/courses/<int:pk>/reject/", api_views.AdminRejectCourseAPIView.as_view(), name="api-admin-reject-course"),
    path("experts/", api_views.ExpertListAPIView.as_view(), name="api-expert-list"),
    path("instructors/", api_views.InstructorListAPIView.as_view(), name="api-instructor-list"),
    path("instructors/add/", api_views.InstructorCreateAPIView.as_view(), name="api-instructor-add"),
    path("instructors/<int:pk>/update/", api_views.InstructorUpdateAPIView.as_view(), name="api-instructor-update"),
    path("instructors/<int:pk>/toggle/", api_views.InstructorToggleActiveAPIView.as_view(), name="api-instructor-toggle"),
    path("admin/instructors/", api_views.AdminInstructorListAPIView.as_view(), name="api-admin-instructor-list"),
    path("course-rating/", api_views.CourseRatingCreateAPIView.as_view(), name="api-course-rating-create"),
    path("courses/<int:course_id>/ratings/", api_views.CourseRatingListAPIView.as_view(), name="api-course-rating-list"),

    # ── AI Knowledge Base & Mentorship ────────────────────────────────────
    path("knowledge/", api_views.CourseKnowledgeListCreateAPIView.as_view(), name="api-knowledge-list-create"),
    path("knowledge/<int:pk>/", api_views.CourseKnowledgeDeleteAPIView.as_view(), name="api-knowledge-delete"),
    path("ai/ask/", api_views.CourseAIAskAPIView.as_view(), name="api-ai-ask"),

    # ── Django template views (used by Django admin dashboard) ─────────────
    path("template/courses/", CourseListView.as_view(), name="course_list"),
    path("template/courses/add/", CourseCreateView.as_view(), name="course_add"),
    path("template/courses/<int:pk>/", CourseDetailView.as_view(), name="course_detail"),
    path("template/courses/<int:pk>/edit/", CourseUpdateView.as_view(), name="course_edit"),
    path("template/courses/<int:pk>/delete/", CourseDeleteView.as_view(), name="course_delete"),
    path("template/experts/", ExpertListView.as_view(), name="expert_list"),
    path("template/experts/add/", ExpertCreateView.as_view(), name="expert_add"),
    path("template/experts/<int:pk>/", ExpertDetailView.as_view(), name="expert_detail"),
    path("template/experts/<int:pk>/edit/", ExpertUpdateView.as_view(), name="expert_edit"),
    path("template/experts/<int:pk>/delete/", ExpertDeleteView.as_view(), name="expert_delete"),
    path("template/courses/<int:course_id>/learn/", AddLearningOutcomeView.as_view(), name="whatstudentwillearn_add"),
    path('template/course-rating/index/', CourseRatingListView.as_view(), name="course-rating-index"),
    path('template/course-rating/create/', CourseRatingCreateView.as_view(), name="course-rating-create"),
    path('template/course-rating/update/<int:pk>/', CourseRatingUpdateView.as_view(), name="course-rating-update"),
    path('template/course-rating/details/<int:pk>/', CourseRatingDetailsView.as_view(), name="course-rating-details"),
    path('template/course-rating/delete/<int:pk>/', CourseRatingDeleteView.as_view(), name="course-rating-delete"),
]
