from rest_framework import generics, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.contrib.auth.models import Permission
from django.db.models import Q

from .models import Role
from .serializers import RoleSerializer, PermissionSerializer


class RoleListCreateAPIView(generics.ListCreateAPIView):
    queryset           = Role.objects.prefetch_related('permissions').order_by('name')
    serializer_class   = RoleSerializer
    permission_classes = [permissions.IsAdminUser]


class RoleDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset           = Role.objects.prefetch_related('permissions')
    serializer_class   = RoleSerializer
    permission_classes = [permissions.IsAdminUser]

    def destroy(self, request, *args, **kwargs):
        role = self.get_object()
        if role.customuser_set.exists():
            return Response(
                {'detail': 'Cannot delete a role that is assigned to users.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return super().destroy(request, *args, **kwargs)


class RolePermissionAddAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        role    = get_object_or_404(Role, pk=pk)
        perm_id = request.data.get('permission_id')
        if not perm_id:
            return Response({'detail': 'permission_id required.'}, status=status.HTTP_400_BAD_REQUEST)
        perm = get_object_or_404(Permission, pk=perm_id)
        role.permissions.add(perm)
        return Response({'message': f'"{perm.name}" added to role.', 'role': RoleSerializer(role).data})


class RolePermissionRemoveAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk, perm_pk):
        role = get_object_or_404(Role, pk=pk)
        perm = get_object_or_404(Permission, pk=perm_pk)
        role.permissions.remove(perm)
        return Response({'message': f'"{perm.name}" removed from role.', 'role': RoleSerializer(role).data})


class PermissionListAPIView(generics.ListAPIView):
    serializer_class   = PermissionSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        search = self.request.query_params.get('search', '')
        qs = Permission.objects.select_related('content_type').order_by('content_type__app_label', 'codename')
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(codename__icontains=search))
        return qs
