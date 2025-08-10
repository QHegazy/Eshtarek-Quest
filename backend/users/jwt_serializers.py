from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.tokens import RefreshToken
from .models import TenantUser


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        role_level = 0
        
        # Add tenant_id to token payload
        tenant_id = ''
        tenant = None
        if hasattr(user, '_tenant_context') and user._tenant_context:
            tenant = user._tenant_context
            tenant_id = str(tenant.id)
        
        token['tenant_id'] = tenant_id

        # Set role level
        if user.is_superuser:
            role_level = 3
        else:
            # First check specific tenant context
            if tenant:
                try:
                    tenant_user = TenantUser.objects.get(user=user, tenant=tenant)
                    if tenant_user.role == 'TENANT_ADMIN':
                        role_level = 20
                    elif tenant_user.role == 'TENANT_USER':
                        role_level = 10
                except TenantUser.DoesNotExist:
                    role_level = 0
            else:
                # If no tenant context, check if admin in any tenant
                tenant_user = TenantUser.objects.filter(user=user, role='TENANT_ADMIN').first()
                if tenant_user:
                    role_level = 20
                else:
                    # Check if user in any tenant
                    tenant_user = TenantUser.objects.filter(user=user).first()
                    if tenant_user and tenant_user.role == 'TENANT_USER':
                        role_level = 10
                    
        token['role_level'] = role_level
        
        return token
    

def get_tokens_for_user(user, tenant=None):
    """
    Generate JWT tokens for user with tenant context and role information
    """
    role_level = 0
    # Set tenant context on user object for token generation
    if tenant:
        user._tenant_context = tenant
    else:
        user._tenant_context = None
    
    refresh = RefreshToken.for_user(user)
    
    # Add tenant_id to token payload
    print(tenant)  
    tenant_id = str(tenant.id) if tenant else ''
    refresh['tenant_id'] = tenant_id
    refresh.access_token['tenant_id'] = tenant_id
    
    # Set role level
    role_level = 0
    
    if user.is_superuser:
        role_level = 3
    else:
        # First check role in the specific tenant context
        if tenant:
            try:
                tenant_user = TenantUser.objects.get(user=user, tenant=tenant)
                if tenant_user.role == 'TENANT_ADMIN':
                    role_level = 20
                elif tenant_user.role == 'TENANT_USER':
                    role_level = 10
            except TenantUser.DoesNotExist:
                pass
        
        # If no role found in specific tenant, check other tenants
        if role_level == 0:
            tenant_user = TenantUser.objects.filter(user=user, role='TENANT_ADMIN').first()
            if tenant_user:
                role_level = 20
            else:
                tenant_user = TenantUser.objects.filter(user=user).first()
                if tenant_user and tenant_user.role == 'TENANT_USER':
                    role_level = 10

    refresh['role_level'] = role_level
    refresh.access_token['role_level'] = role_level

    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


def get_user_context_from_request(request):
    """
    Get user context information from request.
    Returns: dict with role_level, tenant_id, and user_id
    """
    from rest_framework_simplejwt.authentication import JWTAuthentication
    
    try:
        # Get the authorization header
        auth = request.headers.get('Authorization', '')
        if not auth.startswith('Bearer '):
            raise ValueError('No valid Bearer token')
            
        # Get token
        token = auth.split(' ')[1]
        
        # Decode token
        jwt_auth = JWTAuthentication()
        validated_token = jwt_auth.get_validated_token(token)
        return {
            'role_level': validated_token.get('role_level', 0),
            'tenant_id': validated_token.get('tenant_id', ''),
            'user_id': str(request.user.id) if request.user and not request.user.is_anonymous else ''
        }
        
    except Exception:
        return {
            'role_level': 0,
            'tenant_id': '',
            'user_id': ''
        }
    
