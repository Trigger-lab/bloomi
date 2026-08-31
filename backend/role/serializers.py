from rest_framework import serializers
from django.contrib.auth.models import Permission
from .models import Role


class PermissionSerializer(serializers.ModelSerializer):
    app_label = serializers.CharField(source='content_type.app_label', read_only=True)
    model     = serializers.CharField(source='content_type.model',     read_only=True)

    class Meta:
        model  = Permission
        fields = ['id', 'name', 'codename', 'app_label', 'model']


class RoleSerializer(serializers.ModelSerializer):
    permissions_detail = PermissionSerializer(source='permissions', many=True, read_only=True)
    user_count = serializers.SerializerMethodField()

    class Meta:
        model  = Role
        fields = [
            'id', 'name', 'code', 'is_admin',
            'permissions', 'permissions_detail',
            'user_count', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'permissions_detail', 'user_count']

    def get_user_count(self, obj):
        return obj.customuser_set.count()
