from rest_framework import serializers
from .models import Course, Expert, CourseRating, WhatStudentWillLearn, Instructor, CourseKnowledgeDocument
from accounts.serializers import UserSerializer


class WhatStudentWillLearnSerializer(serializers.ModelSerializer):
    class Meta:
        model = WhatStudentWillLearn
        fields = ['id', 'content']


class CourseRatingSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = CourseRating
        fields = ['id', 'course', 'user', 'user_name', 'stars', 'comment', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']

    def get_user_name(self, obj):
        return obj.user.full_name or obj.user.email


class CourseSerializer(serializers.ModelSerializer):
    learning_outcomes = WhatStudentWillLearnSerializer(many=True, read_only=True)
    average_rating = serializers.SerializerMethodField()
    total_ratings = serializers.SerializerMethodField()
    enrollment_count = serializers.SerializerMethodField()
    image = serializers.ImageField(required=False, allow_null=True)
    submitted_by_detail = UserSerializer(source='submitted_by', read_only=True)

    class Meta:
        model = Course
        fields = [
            'id', 'title', 'slug', 'image', 'price', 'level',
            'description', 'overview', 'is_active', 'status', 'rejection_reason',
            'submitted_by', 'submitted_by_detail',
            'learning_outcomes', 'average_rating', 'total_ratings',
            'enrollment_count', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at', 'submitted_by_detail']

    def get_average_rating(self, obj):
        return round(obj.get_average_rating(), 1)

    def get_total_ratings(self, obj):
        return obj.get_total_rating()

    def get_enrollment_count(self, obj):
        return obj.enrollments.filter(is_active=True).count()


class ExpertSerializer(serializers.ModelSerializer):
    class Meta:
        model = Expert
        fields = '__all__'


class InstructorSerializer(serializers.ModelSerializer):
    tags_list = serializers.SerializerMethodField()

    class Meta:
        model = Instructor
        fields = [
            'id', 'name', 'role', 'photo', 'bio', 'rating', 'students_count',
            'tags', 'tags_list', 'linkedin_url', 'twitter_url', 'email',
            'is_active', 'order', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def get_tags_list(self, obj):
        return obj.get_tags_list()



class CourseKnowledgeDocumentSerializer(serializers.ModelSerializer):
    uploaded_by_name = serializers.CharField(source='uploaded_by.full_name', read_only=True)
    course_title = serializers.CharField(source='course.title', read_only=True)
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = CourseKnowledgeDocument
        fields = [
            'id', 'course', 'course_title', 'uploaded_by', 'uploaded_by_name',
            'title', 'file', 'file_url', 'extracted_text', 'summary', 'status', 'created_at'
        ]
        read_only_fields = ['id', 'uploaded_by', 'uploaded_by_name', 'created_at']

    def get_file_url(self, obj):
        if not obj.file:
            return None
        req = self.context.get('request')
        url = obj.file.url
        return req.build_absolute_uri(url) if req else url
