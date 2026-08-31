from rest_framework import serializers
from .models import CourseEnrollment
from course.serializers import CourseSerializer
from accounts.serializers import UserSerializer


class CourseEnrollmentSerializer(serializers.ModelSerializer):
    course_detail = CourseSerializer(source='course', read_only=True)
    student_detail = UserSerializer(source='student', read_only=True)

    class Meta:
        model = CourseEnrollment
        fields = [
            'id', 'course', 'course_detail', 'student', 'student_detail',
            'is_active', 'has_completed', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'student', 'created_at', 'updated_at']
