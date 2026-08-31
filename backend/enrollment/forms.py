from django import forms
from enrollment.models import CourseEnrollment


class CourseEnrollmentForm(forms.ModelForm):
    class Meta:
        model = CourseEnrollment
        exclude = ["has_completed", "is_active"]



