# accounts/serializers.py
from rest_framework import serializers
from .models import CustomUser, Qualification, Profession, FacilitatorProfile


class QualificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Qualification
        fields = ['id', 'name', 'institution', 'year_obtained', 'certificate']
        read_only_fields = ['id']


class ProfessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profession
        fields = ['id', 'name']
        read_only_fields = ['id']


class FacilitatorProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = FacilitatorProfile
        fields = ['id', 'bio', 'linkedin_url', 'facebook_url', 'twitter_url']
        read_only_fields = ['id']


class UserSerializer(serializers.ModelSerializer):
    facilitator_qualification = QualificationSerializer(many=True, read_only=True)
    facilitator_profession    = ProfessionSerializer(read_only=True)
    facilitator_profile       = FacilitatorProfileSerializer(read_only=True)
    role_name = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = [
            'id', 'email', 'full_name', 'phone_number',
            'profile_picture', 'is_active', 'is_staff', 'is_superuser',
            'role', 'role_name', 'user_type', 'verification_status', 'rejection_reason',
            'created_at',
            'facilitator_qualification', 'facilitator_profession', 'facilitator_profile',
        ]
        read_only_fields = ['id', 'email', 'is_staff', 'is_superuser', 'role_name', 'created_at']

    def get_role_name(self, obj):
        return obj.role.name if obj.role else None


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    user_type = serializers.CharField(required=False, default='student')

    class Meta:
        model = CustomUser
        fields = ['email', 'full_name', 'phone_number', 'password', 'user_type']

    def create(self, validated_data):
        user_type = validated_data.get('user_type', 'student')
        user = CustomUser(
            email=validated_data['email'],
            full_name=validated_data.get('full_name', ''),
            phone_number=validated_data.get('phone_number', ''),
            user_type=user_type,
            # Students and tutors registered through the public portal can be verified by admin
            verification_status='verified' if user_type == 'student' else 'pending'
        )
        user.set_password(validated_data['password'])
        user.save()
        return user


class PasswordChangeSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, min_length=6)


class PasswordResetSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)