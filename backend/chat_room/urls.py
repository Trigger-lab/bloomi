from django.urls import path
from chat_room.views.chat import (
    ChatTemplateView,
    GetRoomMessagesAPIView, SendMessageAPIView,  # legacy compat
    MyRoomsAPIView, CreateRoomAPIView,
    RoomDetailAPIView, RoomMessagesAPIView,
    RoomMembersAPIView, RemoveMemberAPIView,
    UserSearchAPIView, UnreadCountsAPIView,
    LiveSessionListCreateAPIView, EndLiveSessionAPIView,
)

urlpatterns = [
    # ── New React API ──────────────────────────────────────────────────────
    path('api/rooms/',                               MyRoomsAPIView.as_view(),       name='api-my-rooms'),
    path('api/rooms/create/',                        CreateRoomAPIView.as_view(),    name='api-create-room'),
    path('api/rooms/<int:room_id>/',                 RoomDetailAPIView.as_view(),    name='api-room-detail'),
    path('api/rooms/<int:room_id>/messages/',        RoomMessagesAPIView.as_view(),  name='api-room-messages'),
    path('api/rooms/<int:room_id>/members/',         RoomMembersAPIView.as_view(),   name='api-room-members'),
    path('api/rooms/<int:room_id>/members/<int:user_id>/remove/', RemoveMemberAPIView.as_view(), name='api-remove-member'),
    path('api/users/search/',                        UserSearchAPIView.as_view(),    name='api-user-search'),
    path('api/unread/',                              UnreadCountsAPIView.as_view(),  name='api-unread-counts'),

    # ── Live Classroom Sessions (Zoom-like) ────────────────────────────────
    path('api/live/',                                LiveSessionListCreateAPIView.as_view(), name='api-live-sessions'),
    path('api/live/<str:meeting_id>/end/',           EndLiveSessionAPIView.as_view(),        name='api-end-live-session'),

    # ── Legacy (kept for signal compatibility) ─────────────────────────────
    path('room/<int:room_id>/messages/',  GetRoomMessagesAPIView.as_view(), name='api-get-messages'),
    path('room/<int:room_id>/send/',      SendMessageAPIView.as_view(),     name='api-send-message'),

    # ── Template ───────────────────────────────────────────────────────────
    path('chat/', ChatTemplateView.as_view(), name='chat'),
]
