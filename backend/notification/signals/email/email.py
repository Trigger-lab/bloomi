# notifications/signals.py
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model
from notification.helpers.global_email_sender import send_email_from_global_config
from notification.models import Notification

User = get_user_model()

@receiver(post_save, sender=Notification)
def notify_user_on_new_notification(sender, instance, created, **kwargs):
    if not created or not instance.user or not instance.user.email:
        return
    try:
        send_email_from_global_config(
            email_subject=instance.title,
            user=instance.user.full_name or instance.user.email,
            email_content=instance.message,
            recipient_email=instance.user.email,
            attachment=None,
        )
    except Exception as e:
        print(f"[signals] Notification email failed for {instance.user.email}: {e}")
    