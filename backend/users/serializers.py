from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User, TenantUser


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'date_joined', 'is_active']
        read_only_fields = ['date_joined']


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'password_confirm']
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        user = User.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()
        return user


class TenantUserSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source='user.email', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    tenant_name = serializers.CharField(source='tenant.name', read_only=True)
    
    class Meta:
        model = TenantUser
        fields = ['id', 'tenant', 'user', 'role', 'created_at', 'updated_at',
                 'user_email', 'user_username', 'tenant_name']


class UserRoleSerializer(serializers.Serializer):
    """Serializer for user role mapping - returns role numbers instead of names"""
    role_level = serializers.IntegerField(read_only=True)
    tenant_role_level = serializers.IntegerField(read_only=True, allow_null=True)


class UserPermissionsSerializer(serializers.Serializer):
    """Serializer for user permissions - only returns what user can do"""
    can_manage_plans = serializers.BooleanField(read_only=True)
    can_manage_users = serializers.BooleanField(read_only=True)
    can_view_all_plans = serializers.BooleanField(read_only=True)
    can_access_admin = serializers.BooleanField(read_only=True)