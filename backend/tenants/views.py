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
    queryset = Tenant.objects.all()
    serializer_class = TenantSerializer
    permission_classes = [permissions.IsAuthenticated, IsTenantAdmin]