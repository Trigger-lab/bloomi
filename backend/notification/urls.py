from django.urls import path
from notification.views.notification import (
    FetchNotificationsAPIView,
    MarkNotificationReadAPIView,
    NotificationListView,
    fetch_notifications,
    mark_notification_read,
)

urlpatterns = [
    # ── DRF API (JWT-authenticated, used by React) ─────────────────────────
    path('notifications/', FetchNotificationsAPIView.as_view(), name='api-fetch-notifications'),
    path('notifications/read/<int:notification_id>/', MarkNotificationReadAPIView.as_view(), name='api-mark-notification-read'),

    # ── Django template views ───────────────────────────────────────────────
    path('template/notifications/list/', NotificationListView.as_view(), name='notification_list'),
]
