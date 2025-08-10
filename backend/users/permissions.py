from rest_framework import permissions
from users.models import TenantUser
import users.jwt_serializers as jwt_serializers


class IsTenantAdmin(permissions.BasePermission):
    """
    Custom permission to only allow tenant admins.
    """

    def has_permission(self, request, view):
        jwt_role_level = jwt_serializers.get_user_context_from_request(request).get('role_level', 0)
        if jwt_role_level != 20:
            return False
        return True