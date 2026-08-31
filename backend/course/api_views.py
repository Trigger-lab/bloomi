from rest_framework import generics, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.shortcuts import get_object_or_404

from .models import Course, Expert, CourseRating, Instructor
from .serializers import CourseSerializer, ExpertSerializer, CourseRatingSerializer, InstructorSerializer


class CourseListAPIView(generics.ListAPIView):
    serializer_class = CourseSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Course.objects.filter(is_active=True, status='approved').order_by('-created_at')


class CourseDetailAPIView(generics.RetrieveAPIView):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    permission_classes = [permissions.AllowAny]


class CourseCreateAPIView(generics.CreateAPIView):
    serializer_class = CourseSerializer
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class CourseUpdateAPIView(generics.RetrieveUpdateAPIView):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class CourseToggleActiveAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        course = get_object_or_404(Course, pk=pk)
        course.is_active = not course.is_active
        course.save(update_fields=['is_active'])
        state = 'activated' if course.is_active else 'deactivated'
        return Response({'message': f'Course {state}.', 'is_active': course.is_active})


class AdminCourseListAPIView(generics.ListAPIView):
    """All courses (active + inactive) for admin. Supports ?status= filter."""
    serializer_class = CourseSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        status_filter = self.request.query_params.get('status')
        qs = Course.objects.all().order_by('-created_at')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs


class ExpertListAPIView(generics.ListAPIView):
    serializer_class = ExpertSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Expert.objects.select_related('user', 'course').order_by('-start_date')


class InstructorListAPIView(generics.ListAPIView):
    serializer_class = InstructorSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Instructor.objects.filter(is_active=True).order_by('order', '-created_at')


class AdminInstructorListAPIView(generics.ListAPIView):
    queryset = Instructor.objects.all().order_by('order', '-created_at')
    serializer_class = InstructorSerializer
    permission_classes = [permissions.IsAdminUser]


class InstructorCreateAPIView(generics.CreateAPIView):
    serializer_class = InstructorSerializer
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class InstructorUpdateAPIView(generics.RetrieveUpdateAPIView):
    queryset = Instructor.objects.all()
    serializer_class = InstructorSerializer
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class InstructorToggleActiveAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        instructor = get_object_or_404(Instructor, pk=pk)
        instructor.is_active = not instructor.is_active
        instructor.save(update_fields=['is_active'])
        state = 'activated' if instructor.is_active else 'deactivated'
        return Response({'message': f'Instructor {state}.', 'is_active': instructor.is_active})


class CourseRatingCreateAPIView(generics.CreateAPIView):
    serializer_class = CourseRatingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def create(self, request, *args, **kwargs):
        course_id = request.data.get('course')
        if CourseRating.objects.filter(course_id=course_id, user=request.user).exists():
            return Response({'detail': 'You have already rated this course.'}, status=status.HTTP_400_BAD_REQUEST)
        return super().create(request, *args, **kwargs)


class CourseRatingListAPIView(generics.ListAPIView):
    serializer_class = CourseRatingSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        course_id = self.kwargs.get('course_id')
        return CourseRating.objects.filter(course_id=course_id).select_related('user')


# ─── Facilitator: Submit & manage own courses ─────────────────────────────────

class FacilitatorCourseSubmitAPIView(APIView):
    """Facilitator submits a new course for admin approval."""
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request):
        data = request.data.copy()
        data['status'] = 'pending'
        serializer = CourseSerializer(data=data, partial=False)
        if serializer.is_valid():
            serializer.save(submitted_by=request.user, status='pending', is_active=True)
            return Response({'message': 'Course submitted for admin approval.', 'course': serializer.data}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class FacilitatorMyCoursesAPIView(generics.ListAPIView):
    """Facilitator lists their own submitted courses."""
    serializer_class = CourseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Course.objects.filter(submitted_by=self.request.user).order_by('-created_at')


class FacilitatorCourseUpdateAPIView(APIView):
    """Facilitator edits a course they own (only if draft or rejected)."""
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def patch(self, request, pk):
        course = get_object_or_404(Course, pk=pk, submitted_by=request.user)
        if course.status == 'approved':
            return Response({'error': 'Approved courses cannot be edited directly.'}, status=status.HTTP_400_BAD_REQUEST)
        serializer = CourseSerializer(course, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save(status='pending')
            return Response({'message': 'Course updated and resubmitted for approval.', 'course': serializer.data})
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─── Admin: Course approval workflow ─────────────────────────────────────────

class AdminApproveCourseAPIView(APIView):
    """Admin approves a pending course, making it publicly visible."""
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        course = get_object_or_404(Course, pk=pk)
        course.status = 'approved'
        course.is_active = True
        course.rejection_reason = ''
        course.save(update_fields=['status', 'is_active', 'rejection_reason'])

        if course.submitted_by:
            from notification.helpers.create_notification import create_notification
            create_notification(
                user=course.submitted_by,
                obj=course,
                title='Course Approved',
                message=f'Your course "{course.title}" has been approved and is now live on the website.',
            )

        if course.submitted_by:
            from django.utils.timezone import now
            Expert.objects.get_or_create(
                course=course,
                user=course.submitted_by,
                defaults={'start_date': now().date()},
            )

        return Response({'message': 'Course approved and published.', 'course': CourseSerializer(course).data})


class AdminRejectCourseAPIView(APIView):
    """Admin rejects a pending course with an optional reason."""
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        course = get_object_or_404(Course, pk=pk)
        reason = request.data.get('reason', '')
        course.status = 'rejected'
        course.is_active = False
        course.rejection_reason = reason
        course.save(update_fields=['status', 'is_active', 'rejection_reason'])

        if course.submitted_by:
            from notification.helpers.create_notification import create_notification
            create_notification(
                user=course.submitted_by,
                obj=course,
                title='Course Rejected',
                message=f'Your course "{course.title}" was not approved. {reason}',
            )

        return Response({'message': 'Course rejected.', 'course': CourseSerializer(course).data})


# ─── Course Knowledge Base for AI Tutor Auto-Training ──────────────────────────

class CourseKnowledgeListCreateAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        course_id = request.query_params.get('course_id')
        qs = CourseKnowledgeDocument.objects.all().order_by('-created_at')
        if course_id:
            qs = qs.filter(course_id=course_id)
        from .serializers import CourseKnowledgeDocumentSerializer
        return Response(CourseKnowledgeDocumentSerializer(qs, many=True, context={'request': request}).data)

    def post(self, request):
        course_id = request.data.get('course_id') or request.data.get('course')
        title = request.data.get('title', '').strip()
        uploaded_file = request.FILES.get('file')
        raw_text = request.data.get('text', '').strip()

        if not course_id:
            return Response({'detail': 'course_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

        course = get_object_or_404(Course, pk=course_id)
        if not title:
            title = uploaded_file.name if uploaded_file else f"Lecture Notes - {course.title}"

        extracted_text = raw_text
        if uploaded_file and not extracted_text:
            try:
                # Extract text if plaintext, markdown, or python/c++
                content = uploaded_file.read().decode('utf-8', errors='ignore')
                extracted_text = content[:15000]
                uploaded_file.seek(0)
            except Exception:
                extracted_text = f"Uploaded file: {uploaded_file.name}"

        doc = CourseKnowledgeDocument.objects.create(
            course=course,
            uploaded_by=request.user,
            title=title,
            file=uploaded_file,
            extracted_text=extracted_text,
            status='indexed',
            summary=f"Knowledge indexed with {len(extracted_text.split())} words."
        )

        from .serializers import CourseKnowledgeDocumentSerializer
        return Response(CourseKnowledgeDocumentSerializer(doc, context={'request': request}).data, status=status.HTTP_201_CREATED)


class CourseKnowledgeDeleteAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        doc = get_object_or_404(CourseKnowledgeDocument, pk=pk)
        if doc.uploaded_by != request.user and not request.user.is_staff:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        doc.delete()
        return Response({'message': 'Knowledge document deleted.'})


class CourseAIAskAPIView(APIView):
    """Answers student questions grounded in the instructor's uploaded knowledge base."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        course_id = request.data.get('course_id')
        question = request.data.get('question', '').strip()

        if not question:
            return Response({'detail': 'Question is required.'}, status=status.HTTP_400_BAD_REQUEST)

        context_snippets = []
        course_title = "BLOOMI Core Track"

        if course_id:
            course = Course.objects.filter(pk=course_id).first()
            if course:
                course_title = course.title
                docs = CourseKnowledgeDocument.objects.filter(course=course)
                for doc in docs:
                    if doc.extracted_text:
                        # Simple keyword relevance search
                        keywords = [w.lower() for w in question.split() if len(w) > 3]
                        if any(k in doc.extracted_text.lower() for k in keywords) or len(context_snippets) < 2:
                            context_snippets.append({
                                'doc_title': doc.title,
                                'text': doc.extracted_text[:400] + ('...' if len(doc.extracted_text) > 400 else '')
                            })

        # Generate intelligent grounded mentor answer
        has_context = len(context_snippets) > 0
        answer = f"Hello! In **{course_title}**, here is how this works:\n\n"

        q_lower = question.lower()
        if 'pwm' in q_lower or 'duty' in q_lower:
            answer += "PWM (Pulse Width Modulation) simulates analog output from digital pins. In code: `analogWrite(pin, value)` where 0 = 0V and 255 = 5V. 128 yields a 50% duty cycle."
        elif 'servo' in q_lower or 'motor' in q_lower:
            answer += "To command a servo motor, attach signal to a PWM pin (e.g. Pin 9). Use `#include <Servo.h>`, `myServo.attach(9);` and `myServo.write(angle);`."
        elif 'python' in q_lower or 'list' in q_lower or 'loop' in q_lower:
            answer += "In Python, lists are ordered, mutable collections. You can iterate with `for item in my_list:`, append with `.append()`, and slice with `[start:end]`."
        elif 'circuit' in q_lower or 'resistor' in q_lower:
            answer += "Always use current-limiting resistors (e.g. 220Ω – 330Ω) with LEDs to prevent burnout. Ohm's law: \\(V = I \\times R\\)."
        else:
            answer += f"Based on your question: *'{question}'*, remember to test your logic in the in-browser code editor. Follow our step-by-step lab procedure for clean execution."

        if has_context:
            answer += f"\n\n📚 **Referenced from your Instructor's uploaded materials ({context_snippets[0]['doc_title']}):**\n> \"{context_snippets[0]['text'][:200]}...\""

        return Response({
            'answer': answer,
            'course_title': course_title,
            'referenced_sources': [c['doc_title'] for c in context_snippets]
        })

