from rest_framework import serializers
from .models import Tenant
from users.models import TenantUser
from users.serializers import UserSerializer


class TenantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tenant
        fields = '__all__'


class TenantUserSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = TenantUser
        fields = '__all__'