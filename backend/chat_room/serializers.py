from rest_framework import serializers
from .models import ChatRoom, ChatParticipant, ChatMessage, LiveSession
from accounts.serializers import UserSerializer


class ChatParticipantSerializer(serializers.ModelSerializer):
    user_detail = UserSerializer(source='user', read_only=True)

    class Meta:
        model  = ChatParticipant
        fields = ['id', 'user', 'user_detail', 'is_admin', 'joined_at']


class ChatMessageSerializer(serializers.ModelSerializer):
    sender_name  = serializers.SerializerMethodField()
    sender_image = serializers.SerializerMethodField()
    attachment_url = serializers.SerializerMethodField()

    class Meta:
        model  = ChatMessage
        fields = [
            'id', 'room', 'sender', 'sender_name', 'sender_image',
            'message', 'attachment', 'attachment_url', 'attachment_type',
            'file_name', 'file_size', 'is_read', 'created_at'
        ]

    def get_sender_name(self, obj):
        return obj.sender.full_name or obj.sender.email

    def get_sender_image(self, obj):
        req = self.context.get('request')
        if obj.sender.profile_picture:
            url = obj.sender.profile_picture.url
            return req.build_absolute_uri(url) if req else url
        if obj.sender.image:
            url = obj.sender.image.url
            return req.build_absolute_uri(url) if req else url
        return None

    def get_attachment_url(self, obj):
        if not obj.attachment:
            return None
        req = self.context.get('request')
        url = obj.attachment.url
        return req.build_absolute_uri(url) if req else url


class ChatRoomSerializer(serializers.ModelSerializer):
    display_name    = serializers.ReadOnlyField()
    participant_count = serializers.SerializerMethodField()
    last_message    = serializers.SerializerMethodField()
    unread_count    = serializers.SerializerMethodField()
    is_admin_in_room = serializers.SerializerMethodField()
    course_title    = serializers.CharField(source='course.title', read_only=True, allow_null=True)

    class Meta:
        model  = ChatRoom
        fields = [
            'id', 'name', 'display_name', 'description', 'room_type', 'avatar',
            'course', 'course_title', 'is_active',
            'participant_count', 'last_message', 'unread_count', 'is_admin_in_room',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def get_participant_count(self, obj):
        return obj.participants.count()

    def get_last_message(self, obj):
        msg = obj.messages.last()
        if not msg:
            return None
        return {
            'text':       (msg.message[:60] if msg.message else f"[{msg.attachment_type.capitalize()}]") if msg else '',
            'sender':     msg.sender.full_name or msg.sender.email,
            'created_at': msg.created_at,
        }

    def get_unread_count(self, obj):
        req = self.context.get('request')
        if not req or not req.user.is_authenticated:
            return 0
        return obj.messages.filter(is_read=False).exclude(sender=req.user).count()

    def get_is_admin_in_room(self, obj):
        req = self.context.get('request')
        if not req or not req.user.is_authenticated:
            return False
        p = obj.participants.filter(user=req.user).first()
        return p.is_admin if p else False


class LiveSessionSerializer(serializers.ModelSerializer):
    host_name = serializers.CharField(source='host.full_name', read_only=True)
    course_title = serializers.CharField(source='course.title', read_only=True, allow_null=True)

    class Meta:
        model = LiveSession
        fields = [
            'id', 'course', 'course_title', 'host', 'host_name',
            'title', 'meeting_id', 'is_active', 'started_at', 'ended_at'
        ]
        read_only_fields = ['id', 'host', 'started_at']
