from rest_framework import viewsets, permissions, status, serializers
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken, AccessToken
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import authenticate
from .models import User, TenantUser
from tenants.models import Tenant
from .serializers import UserSerializer, UserRegistrationSerializer, TenantUserSerializer, UserPermissionsSerializer, UserRoleSerializer
from .jwt_serializers import get_tokens_for_user, get_user_context_from_request
from users.permissions import IsTenantAdmin
from django.conf import settings
from datetime import datetime, timedelta
from django.utils import timezone

# Role Level Constants - Frontend only knows these numbers
ROLE_LEVELS = {
    'SUPER_USER': 3,
    
    # Tenant roles
    'TENANT_USER': 10,
    'TENANT_ADMIN': 20,
}

# Reverse mapping for internal use
LEVEL_TO_ROLE = {v: k for k, v in ROLE_LEVELS.items()}



def set_refresh_token_cookie(response, refresh_token):
    """Set refresh token in HTTP-only cookie"""
    cookie_name = getattr(settings, 'JWT_AUTH_REFRESH_COOKIE', 'refresh_token')
    cookie_secure = getattr(settings, 'JWT_AUTH_SECURE', False)
    cookie_http_only = getattr(settings, 'JWT_AUTH_HTTPONLY', True)
    cookie_samesite = getattr(settings, 'JWT_AUTH_SAMESITE', 'Lax')
    refresh_token_lifetime = getattr(settings, 'REFRESH_TOKEN_LIFETIME', timedelta(days=7))
    
    # Calculate expiry time
    expires = timezone.now() + refresh_token_lifetime
    
    response.set_cookie(
        key=cookie_name,
        value=refresh_token,
        expires=expires,
        secure=cookie_secure,
        httponly=cookie_http_only,
        samesite=cookie_samesite,
        path='/api/v1/auth/'
    )
    return response


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]


class RegisterTenantUser(APIView):
    """Register a new tenant user"""
    permission_classes = [permissions.IsAuthenticated, IsTenantAdmin]
    
    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            data = get_user_context_from_request(request)
            tenant_id = data['tenant_id']
            if not tenant_id:
                return Response({
                    'error': 'Tenant not found'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            try:
                tenant = Tenant.objects.get(id=tenant_id)
            except Tenant.DoesNotExist:
                return Response({
                    'error': 'Tenant not found'
                }, status=status.HTTP_404_NOT_FOUND)
            
            # Check user limit properly using get_user_count method
            current_user_count = tenant.get_user_count()
            if current_user_count >= tenant.max_users:
                return Response({
                    'error': f'Cannot create user. Maximum users limit ({tenant.max_users}) reached.',
                    'current_users': current_user_count,
                    'max_users': tenant.max_users
                }, status=status.HTTP_400_BAD_REQUEST)

            user = serializer.save()
            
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
    
    def get(self, request):
        data = get_user_context_from_request(request)
        tenant_id = data['tenant_id']
        if not tenant_id:
            return Response({'error': 'Tenant not found'}, status=status.HTTP_400_BAD_REQUEST)
            
        users_tenants = TenantUser.objects.filter(tenant=tenant_id)
        users = User.objects.filter(id__in=users_tenants.values_list('user', flat=True))
        
        return Response(UserSerializer(users, many=True).data)


class RegisterView(APIView):
    """User registration view"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            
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
            
            response = Response({
                'user': UserSerializer(user).data,
                'access': tokens['access'],
                'refresh': tokens['refresh'],
                'message': 'User registered successfully'
            }, status=status.HTTP_201_CREATED)
            
            # Set refresh token in HTTP-only cookie
            return set_refresh_token_cookie(response, tokens['refresh'])
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    """User login view"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        # Accept both 'username' and 'email' fields for login
        username = request.data.get('username') or request.data.get('email')
        password = request.data.get('password')
        
        if not username or not password:
            return Response({
                'error': 'Username/email and password are required'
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
                if user.is_superuser:
                    # Superuser login
                    tokens = get_tokens_for_user(user)
                    response = Response({
                        'user': UserSerializer(user).data,
                        'access': tokens['access'],
                        'role': '3', 
                        'message': 'Superuser login successful'
                    }, status=status.HTTP_200_OK)
                    
                    # Set refresh token in HTTP-only cookie
                    return set_refresh_token_cookie(response, tokens['refresh'])
            # Get the tenant for this user
                tenant_user = TenantUser.objects.get(user=user)
                
                tenant = tenant_user.tenant
                # Generate tokens with tenant context
                tokens = get_tokens_for_user(user, tenant)
                
                response = Response({
                'user': UserSerializer(user).data,
                'access': tokens['access'],
                'tenant_id': str(tenant.id),
                'role': tenant_user.role,
                'message': 'Login successful'
            }, status=status.HTTP_200_OK)
                
                # Set refresh token in HTTP-only cookie
                return set_refresh_token_cookie(response, tokens['refresh'])
                

        else:
            return Response({
                'error': 'Invalid credentials'
            }, status=status.HTTP_401_UNAUTHORIZED)


class LogoutView(APIView):
    """User logout view"""
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        try:
            # Try to get refresh token from cookies first, then from request data
            refresh_token = request.COOKIES.get('refresh_token') or request.data.get('refresh_token')
            
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            
            response = Response({
                'message': 'Logged out successfully'
            }, status=status.HTTP_205_RESET_CONTENT)

            # Clear the refresh token cookie
            cookie_name = getattr(settings, 'JWT_AUTH_REFRESH_COOKIE', 'refresh_token')
            response.delete_cookie(
                key=cookie_name,
                path='/api/v1/auth/',
                samesite=getattr(settings, 'JWT_AUTH_SAMESITE', 'Lax')
            )

            return response
        except Exception as e:
            return Response({
                'error': 'Invalid token'
            }, status=status.HTTP_400_BAD_REQUEST)


class TokenRefreshView(APIView):
    """Custom token refresh view that uses HTTP-only cookies"""
    permission_classes = []
    
    def post(self, request):
        # Try to get refresh token from HTTP-only cookie first, then from request body
        refresh_token = request.COOKIES.get('refresh_token') or request.data.get('refresh_token')
        
        if not refresh_token:
            return Response({
                'error': 'No refresh token found'
            }, status=status.HTTP_401_UNAUTHORIZED)
        
        try:
            # Validate and decode the refresh token
            refresh = RefreshToken(refresh_token)
            user_id = refresh['user_id']
            user = User.objects.get(id=user_id)
            
            if user.is_superuser:
                tokens = get_tokens_for_user(user)
                response = Response({
                    'user': UserSerializer(user).data,
                    'access': tokens['access'],
                    'role': '3', 
                    'message': 'Superuser login successful'
                }, status=status.HTTP_200_OK)
                return set_refresh_token_cookie(response, tokens['refresh'])

            # Get tenant information for the user
            try:
                tenant_user = TenantUser.objects.get(user=user)
                tenant = tenant_user.tenant
                
                # Generate new tokens with tenant context
                tokens = get_tokens_for_user(user, tenant)
                
                # Create response with new access token
                response = Response({
                    'access': tokens['access'],
                    'user': UserSerializer(user).data,
                    'tenant_id': str(tenant.id),
                    'role': tenant_user.role,
                    'message': 'Token refreshed successfully'
                }, status=status.HTTP_200_OK)
                
                # Set new refresh token in HTTP-Only cookie
                return set_refresh_token_cookie(response, tokens['refresh'])
                
            except TenantUser.DoesNotExist:
                return Response({
                    'error': 'User is not associated with any tenant'
                }, status=status.HTTP_400_BAD_REQUEST)
            
        except Exception as e:
            return Response({
                'error': 'Invalid or expired refresh token',
                'detail': str(e)
            }, status=status.HTTP_401_UNAUTHORIZED)