from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import authenticate
from .models import User, TenantUser
from tenants.models import Tenant
from .serializers import UserSerializer, UserRegistrationSerializer, TenantUserSerializer, UserPermissionsSerializer, UserRoleSerializer
from .jwt_serializers import get_tokens_for_user
from users.permissions import IsTenantAdmin

# Role Level Constants - Frontend only knows these numbers
ROLE_LEVELS = {
    'SUPER_USER': 3,
    
    # Tenant roles
    'TENANT_USER': 10,
    'TENANT_ADMIN': 20,
}

# Reverse mapping for internal use
LEVEL_TO_ROLE = {v: k for k, v in ROLE_LEVELS.items()}


def get_user_role_level(user):
    """Get user's global role level based on Django flags"""
    if user.is_superuser:
        return ROLE_LEVELS['SUPER_USER']



def get_tenant_role_level(tenant_user_role):
    """Get tenant role level based on tenant role string"""
    if tenant_user_role == 'TENANT_ADMIN':
        return ROLE_LEVELS['TENANT_ADMIN']
    elif tenant_user_role == 'TENANT_USER':
        return ROLE_LEVELS['TENANT_USER']
    else:
        return None


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
   


class RegisterView(APIView):
    """User registration view"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            
            # Get tenant from request context
            tenant = getattr(request, 'tenant', None)
            
            # Generate tokens with tenant context
            tenant = Tenant.objects.create(
                name='Default Tenant',
                domain=f't{str(user.id)[:8]}.com'
            )
            TenantUser.objects.create(
                user=user,
                tenant=tenant,
                role='TENANT_ADMIN' 
            )
            tokens = get_tokens_for_user(user, tenant)
            
            return Response({
                'user': UserSerializer(user).data,
                'access': tokens['access'],
                'refresh': tokens['refresh'],
                'message': 'User registered successfully'
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

class RegisterTenantUser(APIView):
    """Register a new tenant user"""
    permission_classes = [permissions.IsAuthenticated, IsTenantAdmin]
    
    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            tenant = getattr(request, 'tenant', None)
            
            TenantUser.objects.create(
                user=user,
                tenant=tenant,
                role='TENANT_USER' 
            )
            
            return Response({
                'user': UserSerializer(user).data,
                'message': 'Tenant user registered successfully'
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



class LoginView(APIView):
    """User login view"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        
        if not username or not password:
            return Response({
                'error': 'Username and password are required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Try to authenticate with username or email
        user = authenticate(username=username, password=password)
        if not user:
            # Try with email if username auth failed
            try:
                user_obj = User.objects.get(email=username)
                user = authenticate(username=user_obj.username, password=password)
            except User.DoesNotExist:
                pass
        
        if user and user.is_active:
            # Get tenant from request context
            tenant = getattr(request, 'tenant', None)
            
            # Generate tokens with tenant context
            tokens = get_tokens_for_user(user, tenant)
            
            # Get user's tenant information if available
            tenant_info = None
            if tenant:
                try:
                    tenant_user = TenantUser.objects.get(
                        user=user, 
                        tenant=tenant
                    )
                    tenant_info = {
                        'tenant_id': str(tenant.id),
                        'tenant_name': tenant.name,
                        'role': tenant_user.role
                    }
                except TenantUser.DoesNotExist:
                    pass
            
            response_data = {
                'user': UserSerializer(user).data,
                'access': tokens['access'],
                'refresh': tokens['refresh'],
                'message': 'Login successful'
            }
            
            if tenant_info:
                response_data['tenant'] = tenant_info
            
            return Response(response_data, status=status.HTTP_200_OK)
        
        return Response({
            'error': 'Invalid credentials'
        }, status=status.HTTP_401_UNAUTHORIZED)


class LogoutView(APIView):
    """User logout view"""
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        try:
            refresh_token = request.data.get("refresh_token")
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
                return Response({
                    'message': 'Logged out successfully'
                }, status=status.HTTP_205_RESET_CONTENT)
            else:
                return Response({
                    'error': 'Refresh token is required'
                }, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({
                'error': 'Invalid token'
            }, status=status.HTTP_400_BAD_REQUEST)


