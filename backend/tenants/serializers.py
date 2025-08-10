from rest_framework import serializers
from .models import Tenant
from users.models import TenantUser
from users.serializers import UserSerializer


class TenantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tenant
        fields = ['id', 'name', 'domain', 'max_users', 'website', 'status', 
                 'created_at', 'updated_at']


class TenantUserSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = TenantUser
        fields = ['id', 'tenant', 'user', 'role', 'created_at']