import mimetypes
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from django.conf import settings

def send_email_from_global_config(email_subject, user, email_content, recipient_email, attachment=None, attachment_name=None):
    try:
        email_html_content = render_to_string(
            "notification/emails/global_email.html",
            {"username": user, "your_email_content": email_content, "recipient_email": recipient_email},
        )
    except Exception as e:
        # Fall back to plain-text body if template is unavailable
        print(f"[email] Template render failed, using plain text: {e}")
        email_html_content = email_content

    email_message = EmailMultiAlternatives(
        email_subject,
        email_html_content,
        settings.DEFAULT_FROM_EMAIL,
        [recipient_email],
    )
    email_message.content_subtype = "html"

    if attachment:
        filename_to_use = attachment_name if attachment_name else getattr(attachment, 'name', 'attachment')
        content_type, _ = mimetypes.guess_type(filename_to_use)
        email_message.attach(filename_to_use, attachment.read(), content_type or 'application/octet-stream')

    try:
        email_message.send()
        print(f"[email] Sent to {recipient_email}")
        return True
    except Exception as e:
        print(f"[email] Failed to send to {recipient_email}: {e}")
        return False
