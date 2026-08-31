from django.db.models.signals import post_save
from django.dispatch import receiver
from django.conf import settings
from django.contrib.auth import get_user_model
from notification.helpers.global_email_sender import send_email_from_global_config

User = get_user_model()

@receiver(post_save, sender=User)
def notify_user_account_created(sender, instance, created, **kwargs):
    """Sends a welcome email when a new account is created. Never blocks registration on failure."""
    if not created or not instance.email:
        return
    try:
        send_email_from_global_config(
            email_subject="Welcome to Bloomi! Your account is ready",
            user=instance.full_name or instance.email,
            email_content=(
                f"Hello {instance.full_name or instance.email},\n\n"
                "Your Bloomi account has been successfully created.\n"
                "You can now log in and start exploring our courses.\n\n"
                "Happy learning!\n— The Bloomi Team"
            ),
            recipient_email=instance.email,
            attachment=None,
        )
    except Exception as e:
        print(f"[signals] Welcome email failed for {instance.email}: {e}")
