# accounts/api_views.py
from rest_framework import generics, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.shortcuts import get_object_or_404
from .models import CustomUser, Qualification, Profession, FacilitatorProfile
from .serializers import (
    UserSerializer, UserRegistrationSerializer, QualificationSerializer,
    ProfessionSerializer, FacilitatorProfileSerializer,
    PasswordChangeSerializer, PasswordResetSerializer
)

def _get_stats():
    from course.models import Course
    from enrollment.models import CourseEnrollment
    from notification.models import Notification
    return {
        'total_users': CustomUser.objects.count(),
        'active_users': CustomUser.objects.filter(is_active=True).count(),
        'total_courses': Course.objects.count(),
        'active_courses': Course.objects.filter(is_active=True).count(),
        'total_enrollments': CourseEnrollment.objects.count(),
        'active_enrollments': CourseEnrollment.objects.filter(is_active=True).count(),
        'unread_notifications': Notification.objects.filter(is_read=False).count(),
    }


class RegisterAPIView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Registration successful."}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginAPIView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')
        user = authenticate(request, email=email, password=password)
        if user:
            refresh = RefreshToken.for_user(user)
            return Response({
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserSerializer(user).data
            })
        return Response({"error": "Invalid email or password."}, status=status.HTTP_401_UNAUTHORIZED)


class LogoutAPIView(APIView):
    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({"message": "Logged out successfully."})
        except Exception:
            return Response({"error": "Invalid token."}, status=status.HTTP_400_BAD_REQUEST)


class UserListAPIView(generics.ListAPIView):
    queryset = CustomUser.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAdminUser]


class UserDetailAPIView(generics.RetrieveUpdateAPIView):
    queryset = CustomUser.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_object(self):
        return get_object_or_404(CustomUser, pk=self.kwargs['pk'])


class UserToggleActiveAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        user = get_object_or_404(CustomUser, pk=pk)
        user.is_active = not user.is_active
        user.save(update_fields=['is_active'])
        status_str = "activated" if user.is_active else "deactivated"
        return Response({"message": f"User '{user.email}' {status_str} successfully.", "is_active": user.is_active})


class PasswordChangeAPIView(APIView):
    def post(self, request):
        serializer = PasswordChangeSerializer(data=request.data)
        if serializer.is_valid():
            user = request.user
            if not user.check_password(serializer.validated_data['old_password']):
                return Response({"error": "Old password is incorrect."}, status=status.HTTP_400_BAD_REQUEST)
            user.set_password(serializer.validated_data['new_password'])
            user.save()
            return Response({"message": "Password changed successfully."})
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetAPIView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            try:
                user = CustomUser.objects.get(email=email)
                user.set_password(serializer.validated_data['new_password'])
                user.save()
                return Response({"message": "Password reset successfully."})
            except CustomUser.DoesNotExist:
                return Response({"error": "User not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserProfileAPIView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class FacilitatorProfileUpdateAPIView(APIView):
    def post(self, request, pk):
        user = get_object_or_404(CustomUser, pk=pk)
        profile, _ = FacilitatorProfile.objects.get_or_create(user=user)
        serializer = FacilitatorProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": f"Profile for {user.full_name} updated.", "data": serializer.data})
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProfessionAddAPIView(APIView):
    def post(self, request):
        name = request.data.get('name')
        if not name:
            return Response({"error": "Profession name cannot be empty."}, status=status.HTTP_400_BAD_REQUEST)
        profession, created = Profession.objects.get_or_create(user=request.user)
        profession.name = name
        profession.save()
        msg = "Profession added." if created else "Profession updated."
        return Response({"message": msg, "data": ProfessionSerializer(profession).data})


class QualificationAddAPIView(APIView):
    def post(self, request):
        serializer = QualificationSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response({"message": "Qualification added.", "data": serializer.data}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminStatsAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        return Response(_get_stats())


class UserAssignRoleAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        user    = get_object_or_404(CustomUser, pk=pk)
        role_id = request.data.get('role_id')
        if role_id is None or role_id == '':
            user.role = None
        else:
            from role.models import Role
            role      = get_object_or_404(Role, pk=role_id)
            user.role = role
        user.save(update_fields=['role'])
        return Response({'message': 'Role updated.', 'user': UserSerializer(user).data})


class MyInstructorProfileAPIView(APIView):
    """Instructor reads / updates their own FacilitatorProfile + basic user fields."""
    from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        profile, _ = FacilitatorProfile.objects.get_or_create(user=request.user)
        return Response({
            'user':    UserSerializer(request.user).data,
            'profile': FacilitatorProfileSerializer(profile).data,
        })

    def patch(self, request):
        user = request.user

        # Update basic user fields if provided
        user_fields = ['full_name', 'phone_number']
        changed = False
        for f in user_fields:
            if f in request.data:
                setattr(user, f, request.data[f])
                changed = True
        if 'profile_picture' in request.FILES:
            user.profile_picture = request.FILES['profile_picture']
            changed = True
        if changed:
            user.save()

        # Update FacilitatorProfile
        profile, _ = FacilitatorProfile.objects.get_or_create(user=user)
        profile_data = {k: v for k, v in request.data.items() if k in ('bio', 'linkedin_url', 'facebook_url', 'twitter_url')}
        if profile_data:
            serializer = FacilitatorProfileSerializer(profile, data=profile_data, partial=True)
            if serializer.is_valid():
                serializer.save()
            else:
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            'message': 'Profile updated.',
            'user':    UserSerializer(user).data,
            'profile': FacilitatorProfileSerializer(profile).data,
        })


class QualificationDeleteAPIView(APIView):
    def delete(self, request, pk):
        from .models import Qualification
        qual = get_object_or_404(Qualification, pk=pk, user=request.user)
        qual.delete()
        return Response({'message': 'Qualification removed.'}, status=status.HTTP_204_NO_CONTENT)


class DashboardAPIView(APIView):
    """Role-aware dashboard data."""

    def get(self, request):
        from enrollment.models import CourseEnrollment
        from enrollment.serializers import CourseEnrollmentSerializer
        from chat_room.models import ChatParticipant, ChatMessage
        from course.models import Expert, Course, Instructor
        from course.serializers import CourseSerializer, InstructorSerializer
        from notification.models import Notification

        user = request.user
        data = {'role': 'student'}

        # Unread messages / notifications
        room_ids = ChatParticipant.objects.filter(user=user).values_list('room_id', flat=True)
        data['unread_messages'] = ChatMessage.objects.filter(
            room_id__in=room_ids, is_read=False
        ).exclude(sender=user).count()
        data['unread_notifications'] = Notification.objects.filter(user=user, is_read=False).count()
        data['chat_room_count'] = len(room_ids)

        if user.is_staff or user.is_superuser:
            from accounts.models import CustomUser
            data['role'] = 'admin'
            data['total_users']       = CustomUser.objects.count()
            data['total_courses']     = Course.objects.count()
            data['total_enrollments'] = CourseEnrollment.objects.count()
            data['total_instructors'] = Instructor.objects.filter(is_active=True).count()
            # Recent activity
            recent = CourseEnrollment.objects.select_related('student', 'course').order_by('-created_at')[:5]
            data['recent_enrollments'] = CourseEnrollmentSerializer(recent, many=True).data
            return Response(data)

        # Facilitator?
        expert_qs = Expert.objects.filter(user=user, end_date__isnull=True).select_related('course')
        if expert_qs.exists():
            data['role'] = 'facilitator'
            teaching = [e.course for e in expert_qs if e.course]
            data['teaching_courses']  = CourseSerializer(teaching, many=True).data
            data['teaching_count']    = len(teaching)
            course_ids = [c.id for c in teaching]
            student_ids = CourseEnrollment.objects.filter(
                course_id__in=course_ids, is_active=True
            ).values_list('student_id', flat=True).distinct()
            from accounts.models import CustomUser
            data['student_count'] = len(set(student_ids))
            recent_students = CourseEnrollment.objects.filter(
                course_id__in=course_ids
            ).select_related('student', 'course').order_by('-created_at')[:6]
            data['recent_students'] = CourseEnrollmentSerializer(recent_students, many=True).data

        # Student data (always returned even for facilitators)
        enrollments = CourseEnrollment.objects.filter(
            student=user, is_active=True
        ).select_related('course').order_by('-created_at')
        data['enrollment_count']  = enrollments.count()
        data['completed_count']   = enrollments.filter(has_completed=True).count()
        data['enrollments']       = CourseEnrollmentSerializer(enrollments[:8], many=True).data

        return Response(data)


class PublicInstructorProfileAPIView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        user    = get_object_or_404(CustomUser, pk=pk)
        profile = FacilitatorProfile.objects.filter(user=user).first()
        return Response({
            'user':    UserSerializer(user).data,
            'profile': FacilitatorProfileSerializer(profile).data if profile else None,
        })


class AnalyticsAPIView(APIView):
    """Role-aware analytics data for charts."""

    def get(self, request):
        from django.db.models.functions import TruncDay
        from django.db.models import Count
        from django.utils import timezone
        from datetime import timedelta

        today = timezone.now().date()
        start = today - timedelta(days=29)

        def fill_trend(qs_data, day_field, count_field, out_key):
            mapping = {}
            for item in qs_data:
                d = item[day_field]
                if hasattr(d, 'date'):
                    d = d.date()
                mapping[d] = item[count_field]
            result = []
            for i in range(30):
                day = start + timedelta(days=i)
                result.append({'date': day.strftime('%b %d'), out_key: mapping.get(day, 0)})
            return result

        user = request.user
        data = {}

        # ── Admin ──────────────────────────────────────────────────────────────
        if user.is_staff or user.is_superuser:
            from enrollment.models import CourseEnrollment

            enroll_qs = (
                CourseEnrollment.objects
                .filter(created_at__date__gte=start)
                .annotate(day=TruncDay('created_at'))
                .values('day').annotate(cnt=Count('id')).order_by('day')
            )
            data['enrollment_trend'] = fill_trend(enroll_qs, 'day', 'cnt', 'enrollments')

            user_qs = (
                CustomUser.objects
                .filter(date_joined__date__gte=start)
                .annotate(day=TruncDay('date_joined'))
                .values('day').annotate(cnt=Count('id')).order_by('day')
            )
            data['user_trend'] = fill_trend(user_qs, 'day', 'cnt', 'users')

            top = (
                CourseEnrollment.objects
                .values('course__title')
                .annotate(count=Count('id'))
                .order_by('-count')[:7]
            )
            data['top_courses'] = [
                {
                    'name': (c['course__title'][:20] + '…') if len(c['course__title']) > 20 else c['course__title'],
                    'enrollments': c['count'],
                }
                for c in top
            ]

            active   = CustomUser.objects.filter(is_active=True).count()
            inactive = CustomUser.objects.filter(is_active=False).count()
            data['user_status'] = [
                {'name': 'Active',   'value': active,   'color': '#10b981'},
                {'name': 'Inactive', 'value': inactive, 'color': '#f43f5e'},
            ]

            total     = CourseEnrollment.objects.count()
            completed = CourseEnrollment.objects.filter(has_completed=True).count()
            data['completion'] = [
                {'name': 'Completed',   'value': completed,              'color': '#10b981'},
                {'name': 'In Progress', 'value': max(0, total - completed), 'color': '#8b5cf6'},
            ]
            return Response(data)

        # ── Facilitator ────────────────────────────────────────────────────────
        from course.models import Expert
        expert_qs = Expert.objects.filter(user=user, end_date__isnull=True).select_related('course')

        if expert_qs.exists():
            from enrollment.models import CourseEnrollment
            teaching   = [e.course for e in expert_qs if e.course]
            course_ids = [c.id for c in teaching]

            course_stats = []
            for course in teaching:
                total = CourseEnrollment.objects.filter(course=course).count()
                done  = CourseEnrollment.objects.filter(course=course, has_completed=True).count()
                title = (course.title[:18] + '…') if len(course.title) > 18 else course.title
                course_stats.append({'name': title, 'students': total, 'completed': done, 'active': total - done})
            data['course_stats'] = course_stats

            if course_ids:
                enroll_qs = (
                    CourseEnrollment.objects
                    .filter(course_id__in=course_ids, created_at__date__gte=start)
                    .annotate(day=TruncDay('created_at'))
                    .values('day').annotate(cnt=Count('id')).order_by('day')
                )
                data['enrollment_trend'] = fill_trend(enroll_qs, 'day', 'cnt', 'enrollments')

            total = CourseEnrollment.objects.filter(course_id__in=course_ids).count()
            done  = CourseEnrollment.objects.filter(course_id__in=course_ids, has_completed=True).count()
            data['completion'] = [
                {'name': 'Completed',   'value': done,              'color': '#10b981'},
                {'name': 'In Progress', 'value': max(0, total - done), 'color': '#8b5cf6'},
            ]
            return Response(data)

        # ── Student ────────────────────────────────────────────────────────────
        from enrollment.models import CourseEnrollment
        enrollments = CourseEnrollment.objects.filter(student=user, is_active=True).select_related('course')
        total = enrollments.count()
        done  = enrollments.filter(has_completed=True).count()

        data['completion'] = [
            {'name': 'Completed',   'value': done,              'color': '#10b981'},
            {'name': 'In Progress', 'value': max(0, total - done), 'color': '#8b5cf6'},
        ]
        data['course_progress'] = [
            {
                'name': (e.course.title[:18] + '…') if len(e.course.title) > 18 else e.course.title,
                'progress': 100 if e.has_completed else 33,
            }
            for e in enrollments[:8]
        ]
        return Response(data)


# ─── Registration Verification & Admin User Management ─────────────────────────

class VerifyUserAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, user_id):
        user = get_object_or_404(CustomUser, pk=user_id)
        user.verification_status = 'verified'
        user.is_active = True
        user.rejection_reason = ''
        user.save()
        return Response({'message': f'User {user.email} verified successfully.', 'user': UserSerializer(user).data})


class RejectUserAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, user_id):
        user = get_object_or_404(CustomUser, pk=user_id)
        reason = request.data.get('reason', 'Registration was not approved by the administrator.')
        user.verification_status = 'rejected'
        user.rejection_reason = reason
        user.save()
        return Response({'message': f'User {user.email} rejected.', 'user': UserSerializer(user).data})


class PendingVerificationsAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        pending_users = CustomUser.objects.filter(verification_status='pending').order_by('-created_at')
        return Response(UserSerializer(pending_users, many=True).data)


class AdminCreateUserAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        email = request.data.get('email', '').strip()
        full_name = request.data.get('full_name', '').strip()
        password = request.data.get('password', '').strip()
        user_type = request.data.get('user_type', 'student')
        role_id = request.data.get('role_id')

        if not email or not password:
            return Response({'detail': 'Email and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

        if CustomUser.objects.filter(email=email).exists():
            return Response({'detail': 'User with this email already exists.'}, status=status.HTTP_400_BAD_REQUEST)

        user = CustomUser.objects.create_user(
            email=email,
            password=password,
            full_name=full_name,
            user_type=user_type,
            verification_status='verified',
            is_active=True
        )
        if role_id:
            from role.models import Role
            r = Role.objects.filter(pk=role_id).first()
            if r:
                user.role = r
                user.save()

        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class AdminDeleteUserAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def delete(self, request, user_id):
        user = get_object_or_404(CustomUser, pk=user_id)
        if user == request.user:
            return Response({'detail': 'You cannot delete your own account.'}, status=status.HTTP_400_BAD_REQUEST)
        user.delete()
        return Response({'message': 'User deleted successfully.'})