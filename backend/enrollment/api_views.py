from rest_framework import generics, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from .models import CourseEnrollment
from .serializers import CourseEnrollmentSerializer
from course.models import Course


class CourseEnrollmentListAPIView(generics.ListAPIView):
    serializer_class = CourseEnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return CourseEnrollment.objects.all().select_related('course', 'student').order_by('-created_at')
        return CourseEnrollment.objects.filter(student=user).select_related('course').order_by('-created_at')


class CourseEnrollmentCreateAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        course_id = request.data.get('course')
        if not course_id:
            return Response({'detail': 'Course ID is required.'}, status=status.HTTP_400_BAD_REQUEST)

        course = get_object_or_404(Course, pk=course_id, is_active=True)

        if CourseEnrollment.objects.filter(course=course, student=request.user).exists():
            return Response({'detail': 'You are already enrolled in this course.'}, status=status.HTTP_400_BAD_REQUEST)

        enrollment = CourseEnrollment.objects.create(course=course, student=request.user)
        serializer = CourseEnrollmentSerializer(enrollment)
        return Response({'message': 'Successfully enrolled!', 'enrollment': serializer.data}, status=status.HTTP_201_CREATED)


class AdminEnrollmentListAPIView(generics.ListAPIView):
    queryset = CourseEnrollment.objects.all().select_related('course', 'student').order_by('-created_at')
    serializer_class = CourseEnrollmentSerializer
    permission_classes = [permissions.IsAdminUser]


class CompleteEnrollmentAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        enrollment = get_object_or_404(CourseEnrollment, pk=pk, student=request.user)
        enrollment.has_completed = True
        enrollment.save(update_fields=['has_completed'])
        return Response({'message': 'Course marked as completed!', 'has_completed': True})


# ─── Facilitator: Student management ─────────────────────────────────────────

class FacilitatorStudentsAPIView(APIView):
    """Returns all students enrolled in the facilitator's courses."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from course.models import Expert
        expert_qs = Expert.objects.filter(user=request.user, end_date__isnull=True).values_list('course_id', flat=True)
        enrollments = (
            CourseEnrollment.objects
            .filter(course_id__in=list(expert_qs), is_active=True)
            .select_related('student', 'course')
            .order_by('-created_at')
        )
        serializer = CourseEnrollmentSerializer(enrollments, many=True)
        return Response(serializer.data)


class FacilitatorMarkStudentCompleteAPIView(APIView):
    """Facilitator marks a student's enrollment as completed."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        from course.models import Expert
        enrollment = get_object_or_404(CourseEnrollment, pk=pk)
        # Verify the facilitator teaches that course
        teaches = Expert.objects.filter(user=request.user, course=enrollment.course, end_date__isnull=True).exists()
        if not teaches:
            return Response({'error': 'You are not a facilitator for this course.'}, status=status.HTTP_403_FORBIDDEN)
        enrollment.has_completed = True
        enrollment.save(update_fields=['has_completed'])
        return Response({'message': 'Student marked as completed.', 'has_completed': True})


class FacilitatorRemoveStudentAPIView(APIView):
    """Facilitator deactivates (removes) a student from their course."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        from course.models import Expert
        enrollment = get_object_or_404(CourseEnrollment, pk=pk)
        teaches = Expert.objects.filter(user=request.user, course=enrollment.course, end_date__isnull=True).exists()
        if not teaches:
            return Response({'error': 'You are not a facilitator for this course.'}, status=status.HTTP_403_FORBIDDEN)
        enrollment.is_active = False
        enrollment.save(update_fields=['is_active'])
        return Response({'message': 'Student removed from course.'})
