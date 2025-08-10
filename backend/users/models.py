from django.db import models
from django.contrib.auth.models import AbstractUser
from tenants.models import Tenant
import uuid


class User(AbstractUser):
    """Global user model - users exist across the entire system"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.username


class TenantUser(models.Model):
    """Junction model for user-tenant relationships with roles"""
    ROLE_CHOICES = [
        ('TENANT_ADMIN', 'Tenant Admin'),     
        ('TENANT_USER', 'Tenant User'),        
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tenant_users')
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='users', null=True, blank=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='TENANT_USER')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ('user', 'tenant')
    
    def __str__(self):
        return f"{self.user.username} - {self.tenant.name} ({self.role})"