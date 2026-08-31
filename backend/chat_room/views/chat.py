from django.views.generic import TemplateView
from django.contrib.auth.mixins import LoginRequiredMixin
from django.shortcuts import get_object_or_404
from django.db.models import Q
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status, generics
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from chat_room.models import ChatRoom, ChatParticipant, ChatMessage, LiveSession
from chat_room.serializers import (
    ChatRoomSerializer, ChatMessageSerializer, ChatParticipantSerializer, LiveSessionSerializer
)
from accounts.models import CustomUser
from course.models import Course, Expert
from enrollment.models import CourseEnrollment


# ─── helpers ──────────────────────────────────────────────────────────────────

def _is_participant(room, user):
    return ChatParticipant.objects.filter(room=room, user=user).exists()


def _get_staff_room():
    """Return (or create) the single Staff room."""
    room, _ = ChatRoom.objects.get_or_create(
        room_type='Staff',
        defaults={'name': 'Staff & Admin', 'description': 'Private room for staff and administrators.', 'avatar': 'amber'},
    )
    return room


def _sync_user_course_rooms(user):
    """Ensure student and tutors are automatically placed into the chat rooms of their courses."""
    if not user.is_authenticated:
        return

    # 1. If student: Find enrolled courses
    enrolled_courses = CourseEnrollment.objects.filter(student=user, is_active=True).values_list('course_id', flat=True)
    for cid in enrolled_courses:
        c = Course.objects.filter(pk=cid).first()
        if c:
            room, _ = ChatRoom.objects.get_or_create(
                course=c,
                room_type='Group',
                defaults={
                    'name': f'{c.title} Class Group',
                    'description': f'Official class discussion and resource sharing for {c.title}.',
                    'avatar': 'violet',
                    'created_by': c.submitted_by or user
                }
            )
            ChatParticipant.objects.get_or_create(room=room, user=user, defaults={'is_admin': False})

    # 2. If tutor / expert: Find assigned courses
    assigned_courses = Expert.objects.filter(user=user).values_list('course_id', flat=True)
    submitted_courses = Course.objects.filter(submitted_by=user).values_list('id', flat=True)
    all_tutor_courses = set(list(assigned_courses) + list(submitted_courses))

    for cid in all_tutor_courses:
        c = Course.objects.filter(pk=cid).first()
        if c:
            room, _ = ChatRoom.objects.get_or_create(
                course=c,
                room_type='Group',
                defaults={
                    'name': f'{c.title} Class Group',
                    'description': f'Official class discussion and resource sharing for {c.title}.',
                    'avatar': 'cyan',
                    'created_by': user
                }
            )
            ChatParticipant.objects.get_or_create(room=room, user=user, defaults={'is_admin': True})


# ─── Room list / creation ──────────────────────────────────────────────────────

class MyRoomsAPIView(APIView):
    """All rooms the requesting user participates in."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # Auto-sync course enrollments & staff room
        _sync_user_course_rooms(request.user)

        if request.user.is_staff or request.user.is_superuser:
            staff_room = _get_staff_room()
            ChatParticipant.objects.get_or_create(
                room=staff_room, user=request.user,
                defaults={'is_admin': request.user.is_superuser},
            )

        participations = ChatParticipant.objects.filter(user=request.user).select_related('room__course').order_by('-room__created_at')
        rooms = [p.room for p in participations if p.room.is_active]
        serializer = ChatRoomSerializer(rooms, many=True, context={'request': request})
        return Response(serializer.data)


class CreateRoomAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        name        = request.data.get('name', '').strip()
        description = request.data.get('description', '').strip()
        room_type   = request.data.get('room_type', 'StudentGroup')
        avatar      = request.data.get('avatar', 'violet')
        member_ids  = request.data.get('member_ids', [])

        if not name:
            return Response({'detail': 'Room name is required.'}, status=status.HTTP_400_BAD_REQUEST)

        allowed_types = ['StudentGroup', 'FacilitatorGroup', 'Private', 'Group']
        if room_type not in allowed_types:
            room_type = 'StudentGroup'

        room = ChatRoom.objects.create(
            name=name, description=description,
            room_type=room_type, avatar=avatar,
            created_by=request.user,
        )
        ChatParticipant.objects.create(room=room, user=request.user, is_admin=True)

        for uid in member_ids:
            try:
                u = CustomUser.objects.get(pk=uid)
                ChatParticipant.objects.get_or_create(room=room, user=u, defaults={'is_admin': False})
            except CustomUser.DoesNotExist:
                pass

        return Response(ChatRoomSerializer(room, context={'request': request}).data, status=status.HTTP_201_CREATED)


# ─── Room detail / messaging with Media Attachments ────────────────────────────

class RoomDetailAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, room_id):
        room = get_object_or_404(ChatRoom, pk=room_id, is_active=True)
        if not _is_participant(room, request.user):
            return Response({'detail': 'Not a participant.'}, status=status.HTTP_403_FORBIDDEN)
        return Response(ChatRoomSerializer(room, context={'request': request}).data)


class RoomMessagesAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request, room_id):
        room = get_object_or_404(ChatRoom, pk=room_id)
        if not _is_participant(room, request.user):
            return Response({'detail': 'Not a participant.'}, status=status.HTTP_403_FORBIDDEN)

        since = request.query_params.get('since')
        qs = room.messages.select_related('sender').order_by('created_at')
        if since:
            qs = qs.filter(created_at__gt=since)

        qs.exclude(sender=request.user).update(is_read=True)
        serializer = ChatMessageSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request, room_id):
        room = get_object_or_404(ChatRoom, pk=room_id)
        if not _is_participant(room, request.user):
            return Response({'detail': 'Not a participant.'}, status=status.HTTP_403_FORBIDDEN)

        text = request.data.get('message', '').strip()
        attachment = request.FILES.get('attachment')
        attachment_type = request.data.get('attachment_type', 'text')
        file_name = request.data.get('file_name', '')
        file_size = request.data.get('file_size', '')

        if not text and not attachment:
            return Response({'detail': 'Message or attachment is required.'}, status=status.HTTP_400_BAD_REQUEST)

        if attachment and not file_name:
            file_name = attachment.name

        msg = ChatMessage.objects.create(
            room=room,
            sender=request.user,
            message=text,
            attachment=attachment,
            attachment_type=attachment_type if attachment else 'text',
            file_name=file_name,
            file_size=file_size,
        )
        return Response(ChatMessageSerializer(msg, context={'request': request}).data, status=status.HTTP_201_CREATED)


# ─── Members management ────────────────────────────────────────────────────────

class RoomMembersAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, room_id):
        room = get_object_or_404(ChatRoom, pk=room_id)
        if not _is_participant(room, request.user):
            return Response({'detail': 'Not a participant.'}, status=status.HTTP_403_FORBIDDEN)
        participants = room.participants.select_related('user').order_by('-is_admin', 'user__full_name')
        return Response(ChatParticipantSerializer(participants, many=True).data)

    def post(self, request, room_id):
        room = get_object_or_404(ChatRoom, pk=room_id)
        p = ChatParticipant.objects.filter(room=room, user=request.user).first()
        if not p or (not p.is_admin and not request.user.is_staff):
            return Response({'detail': 'Only room admins can add members.'}, status=status.HTTP_403_FORBIDDEN)

        user_id = request.data.get('user_id')
        if not user_id:
            return Response({'detail': 'user_id required.'}, status=status.HTTP_400_BAD_REQUEST)

        user = get_object_or_404(CustomUser, pk=user_id)
        participant, created = ChatParticipant.objects.get_or_create(room=room, user=user, defaults={'is_admin': False})
        if not created:
            return Response({'detail': 'User is already a member.'}, status=status.HTTP_400_BAD_REQUEST)
        return Response(ChatParticipantSerializer(participant).data, status=status.HTTP_201_CREATED)


class RemoveMemberAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, room_id, user_id):
        room = get_object_or_404(ChatRoom, pk=room_id)
        p = ChatParticipant.objects.filter(room=room, user=request.user).first()
        can_remove = (p and p.is_admin) or request.user.is_staff or request.user.id == int(user_id)
        if not can_remove:
            return Response({'detail': 'Not allowed.'}, status=status.HTTP_403_FORBIDDEN)
        ChatParticipant.objects.filter(room=room, user_id=user_id).delete()
        return Response({'message': 'Member removed.'})


# ─── Course-Scoped User Search ────────────────────────────────────────────────

class UserSearchAPIView(APIView):
    """Search users scoped to shared courses (or global if staff)."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        q = request.query_params.get('q', '').strip()
        exclude_room = request.query_params.get('exclude_room')
        if len(q) < 2:
            return Response([])

        # If staff, can search everyone
        if request.user.is_staff or request.user.is_superuser:
            qs = CustomUser.objects.filter(
                Q(full_name__icontains=q) | Q(email__icontains=q),
                is_active=True,
            ).exclude(pk=request.user.pk)[:20]
        else:
            # Scope to students & tutors in shared courses
            user_courses = CourseEnrollment.objects.filter(student=request.user, is_active=True).values_list('course_id', flat=True)
            peer_students = CourseEnrollment.objects.filter(course_id__in=user_courses, is_active=True).values_list('student_id', flat=True)
            course_tutors = Expert.objects.filter(course_id__in=user_courses).values_list('user_id', flat=True)
            allowed_uids = set(list(peer_students) + list(course_tutors))

            qs = CustomUser.objects.filter(
                Q(full_name__icontains=q) | Q(email__icontains=q),
                id__in=allowed_uids,
                is_active=True,
            ).exclude(pk=request.user.pk)[:20]

        if exclude_room:
            existing = ChatParticipant.objects.filter(room_id=exclude_room).values_list('user_id', flat=True)
            qs = qs.exclude(pk__in=existing)

        from accounts.serializers import UserSerializer
        return Response(UserSerializer(qs, many=True).data)


# ─── Live Classroom Video Sessions (Zoom-like) ────────────────────────────────

class LiveSessionListCreateAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        course_id = request.query_params.get('course_id')
        qs = LiveSession.objects.filter(is_active=True)
        if course_id:
            qs = qs.filter(course_id=course_id)
        serializer = LiveSessionSerializer(qs.order_by('-started_at'), many=True)
        return Response(serializer.data)

    def post(self, request):
        title = request.data.get('title', '').strip()
        course_id = request.data.get('course_id')
        meeting_id = request.data.get('meeting_id') or f"bloomi-room-{int(timezone.now().timestamp())}"

        if not title:
            title = f"Live Classroom Session - {request.user.full_name or 'Instructor'}"

        course = None
        if course_id:
            course = Course.objects.filter(pk=course_id).first()

        session = LiveSession.objects.create(
            course=course,
            host=request.user,
            title=title,
            meeting_id=meeting_id,
            is_active=True,
        )
        return Response(LiveSessionSerializer(session).data, status=status.HTTP_201_CREATED)


class EndLiveSessionAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, meeting_id):
        session = get_object_or_404(LiveSession, meeting_id=meeting_id)
        if session.host != request.user and not request.user.is_staff:
            return Response({'detail': 'Only host or admin can end session.'}, status=status.HTTP_403_FORBIDDEN)

        session.is_active = False
        session.ended_at = timezone.now()
        session.save()
        return Response({'message': 'Live session ended successfully.'})


# ─── Unread counts ─────────────────────────────────────────────────────────────

class UnreadCountsAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        room_ids = ChatParticipant.objects.filter(user=request.user).values_list('room_id', flat=True)
        counts = {}
        for rid in room_ids:
            c = ChatMessage.objects.filter(room_id=rid, is_read=False).exclude(sender=request.user).count()
            if c:
                counts[str(rid)] = c
        total = sum(counts.values())
        return Response({'total': total, 'by_room': counts})


# ─── Legacy Template & Signal Views ───────────────────────────────────────────

class ChatTemplateView(LoginRequiredMixin, TemplateView):
    template_name = 'chat_room/chat.html'


class GetRoomMessagesAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, room_id):
        room = get_object_or_404(ChatRoom, pk=room_id)
        messages = room.messages.order_by('created_at')
        return Response(ChatMessageSerializer(messages, many=True).data)


class SendMessageAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, room_id):
        room = get_object_or_404(ChatRoom, pk=room_id)
        text = request.data.get('message', '').strip()
        if not text:
            return Response({'detail': 'Message text is required.'}, status=status.HTTP_400_BAD_REQUEST)
        msg = ChatMessage.objects.create(room=room, sender=request.user, message=text)
        return Response(ChatMessageSerializer(msg).data, status=status.HTTP_201_CREATED)

