from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from django.utils import timezone
from .models import Tenant
from .serializers import TenantSerializer
from users.permissions import IsTenantAdmin
from subscriptions.models import Subscription
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView

class TenantViewSet(viewsets.ModelViewSet):
    serializer_class = TenantSerializer
    permission_classes = [permissions.IsAuthenticated, IsTenantAdmin]
    
    def get_queryset(self):
        """Filter tenants to only show those the user has access to"""
        # Get tenants through the TenantUser relationship
        tenant_ids = self.request.user.tenant_users.values_list('tenant_id', flat=True)
        return Tenant.objects.filter(id__in=tenant_ids)
    
    def get_object(self):
        """Ensure user can only access tenants they belong to"""
        obj = super().get_object()
        # Check if user has access to this tenant through TenantUser relationship
        if not self.request.user.tenant_users.filter(tenant_id=obj.id).exists():
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Access denied to this tenant")
        return obj