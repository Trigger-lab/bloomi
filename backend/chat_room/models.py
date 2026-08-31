from django.db import models
from course.models import TimestampMixin, Course
from django.conf import settings


ROOM_COLORS = ['violet', 'cyan', 'emerald', 'amber', 'rose', 'blue', 'fuchsia', 'teal']


class ChatRoom(TimestampMixin):
    ROOM_TYPE_CHOICES = [
        ('Group',            'Course Group'),
        ('Private',          'Private'),
        ('Staff',            'Staff & Admin'),
        ('StudentGroup',     'Student Group'),
        ('FacilitatorGroup', 'Facilitator Group'),
    ]

    course      = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='chat_rooms', null=True, blank=True)
    name        = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    room_type   = models.CharField(max_length=25, choices=ROOM_TYPE_CHOICES)
    avatar      = models.CharField(max_length=20, default='violet')  # colour token
    created_by  = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='created_chat_rooms')
    is_active   = models.BooleanField(default=True)

    def __str__(self):
        return self.display_name

    @property
    def display_name(self):
        if self.name:
            return self.name
        if self.course:
            return f'{self.course.title}'
        return f'{self.get_room_type_display()} Room'


class ChatParticipant(TimestampMixin):
    room      = models.ForeignKey(ChatRoom, on_delete=models.CASCADE, related_name='participants')
    user      = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='chat_participations')
    is_admin  = models.BooleanField(default=False)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('room', 'user')

    def __str__(self):
        return f'{self.user} in {self.room}'


class ChatMessage(TimestampMixin):
    ATTACHMENT_TYPE_CHOICES = [
        ('text',     'Text'),
        ('image',    'Image'),
        ('video',    'Video'),
        ('document', 'Document'),
        ('code',     'Code Snippet'),
        ('audio',    'Audio'),
    ]

    room            = models.ForeignKey(ChatRoom, on_delete=models.CASCADE, related_name='messages')
    sender          = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_messages')
    message         = models.TextField(blank=True)
    attachment      = models.FileField(upload_to='chat_attachments/', null=True, blank=True)
    attachment_type = models.CharField(max_length=20, default='text', choices=ATTACHMENT_TYPE_CHOICES)
    file_name       = models.CharField(max_length=255, blank=True)
    file_size       = models.CharField(max_length=50, blank=True)
    is_read         = models.BooleanField(default=False)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f'{self.sender}: {self.message[:40]}'


class LiveSession(TimestampMixin):
    course      = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='live_sessions', null=True, blank=True)
    host        = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='hosted_live_sessions')
    title       = models.CharField(max_length=200)
    meeting_id  = models.CharField(max_length=100, unique=True)
    is_active   = models.BooleanField(default=True)
    started_at  = models.DateTimeField(auto_now_add=True)
    ended_at    = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.title} ({self.meeting_id}) - {self.course.title if self.course else 'Open'}"
