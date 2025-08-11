from django.db import models
from django.conf import settings
import uuid



class Tenant(models.Model):
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('SUSPENDED', 'Suspended'),
        ('CANCELLED', 'Cancelled'),
        ('PENDING', 'Pending Setup'),
    ]
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    domain = models.CharField(max_length=50, unique=True)
    max_users = models.IntegerField(default=0) 
    features = models.JSONField(default=dict)
    website = models.URLField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    current_balance = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    credit_limit = models.DecimalField(max_digits=100, decimal_places=2, default=0.00)
    cancelled_at = models.DateTimeField(null=True, blank=True)  
    activated_at = models.DateTimeField(null=True, blank=True)
    suspended_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.name
    
    def get_user_count(self):
        return self.users.exclude(role='TENANT_ADMIN').count()
    
    def can_add_user(self):
        return self.get_user_count() < self.max_users
    
    @property
    def available_balance(self):
        """Total available balance including credit limit"""
        return self.current_balance + self.credit_limit
    
    @property
    def is_overdue(self):
        """Check if balance is negative beyond credit limit"""
        return self.current_balance < -self.credit_limit
    
    def can_charge(self, amount):
        """Check if tenant can be charged the specified amount"""
        return (self.current_balance - amount) >= -self.credit_limit





