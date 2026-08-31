from django.db import models
from django.utils.text import slugify
from django.conf import settings
from django.utils.timezone import now


class TimestampMixin(models.Model):
    """Reusable timestamp fields for created/updated tracking"""
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Course(TimestampMixin):
    LEVEL_CHOICES = [
        ("beginner", "Beginner"),
        ("intermediate", "Intermediate"),
        ("advanced", "Advanced"),
    ]

    STATUS_CHOICES = [
        ("draft", "Draft"),
        ("pending", "Pending Approval"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
    ]

    title = models.CharField(max_length=200)
    slug = models.SlugField(blank=True)
    image = models.ImageField(upload_to="courses/", blank=True, null=True)
    price = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    level = models.CharField(max_length=20, choices=LEVEL_CHOICES, default="beginner")
    description = models.TextField()
    overview = models.TextField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="approved")
    submitted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name="submitted_courses",
    )
    rejection_reason = models.TextField(blank=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title
    
    def current_expert(self):
        today = now().date()
        return self.expert_assignments.filter(
            start_date__lte=today, 
            end_date__isnull=True
        ).first()

    def get_course_ratings(self):
        return self.course_ratings.all()

    def get_total_rating(self):
        return self.get_course_ratings().count()
        
    def get_average_rating(self):
        total = 0
        ratings = self.get_course_ratings()
        for rating in ratings:
            total += rating.stars
        if ratings:
            return total / ratings.count()
        return 0
    

class Expert(TimestampMixin):
    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="expert_assignments", null=True, blank=True
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="course_assignments", null=True, blank=True
    )
    
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["-start_date"]
        constraints = [
            models.UniqueConstraint(
                fields=["course", "user", "start_date"],
                name="unique_course_user_start"
            )
        ]

    def __str__(self):
        return f"{self.user} → {self.course} ({self.start_date})"


class WhatStudentWillLearn(TimestampMixin):
    course = models.ForeignKey(
        "Course",  
        on_delete=models.CASCADE,
        related_name="learning_outcomes"
    )
    content = models.TextField(help_text="Describe what the student will learn in this course")

    def __str__(self):
        return f"{self.course.title} → {self.content[:50]}..." 


class Instructor(TimestampMixin):
    name = models.CharField(max_length=200)
    role = models.CharField(max_length=200)
    photo = models.ImageField(upload_to='instructors/', blank=True, null=True)
    bio = models.TextField(blank=True, null=True)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=5.0)
    students_count = models.PositiveIntegerField(default=0)
    tags = models.CharField(max_length=500, blank=True, help_text='Comma-separated tags')
    linkedin_url = models.URLField(blank=True, null=True)
    twitter_url = models.URLField(blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    is_active = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', '-created_at']

    def __str__(self):
        return self.name

    def get_tags_list(self):
        return [t.strip() for t in self.tags.split(',') if t.strip()]


class CourseRating(TimestampMixin):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='course_ratings')
    user = models.ForeignKey("accounts.CustomUser", on_delete=models.CASCADE)
    stars = models.PositiveSmallIntegerField(choices=[(i, i) for i in range(1, 6)])
    comment = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('course', 'user') 

    def __str__(self):
        return f"{self.user.full_name} - {self.course.title} ({self.stars} Stars)"


class CourseKnowledgeDocument(TimestampMixin):
    """Knowledge base document uploaded by tutors to train/inform the course AI Tutor."""
    STATUS_CHOICES = [
        ('processing', 'Processing'),
        ('indexed', 'Indexed / Active'),
        ('failed', 'Failed'),
    ]

    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='knowledge_documents')
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='uploaded_knowledge_docs')
    title = models.CharField(max_length=255)
    file = models.FileField(upload_to='course_knowledge/', null=True, blank=True)
    extracted_text = models.TextField(blank=True, help_text='Extracted content text indexed for the AI Tutor')
    summary = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='indexed')

    def __str__(self):
        return f"{self.course.title} - {self.title}"
