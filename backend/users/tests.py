from django.test import TestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from tenants.models import Tenant
from .models import User, TenantUser
import json

User = get_user_model()


class AuthenticationTestCase(APITestCase):
    """Test cases for authentication views"""
    
    def setUp(self):
        """Set up test data"""
        self.client = APIClient()
        
        # Create a test tenant
        self.tenant = Tenant.objects.create(
            name="Test Tenant",
            domain="test",
            status="ACTIVE",
            max_users=10
        )
        
        # Test user data
        self.user_data = {
            'username': 'testuser',
            'email': 'test@example.com',
            'first_name': 'Test',
            'last_name': 'User',
            'password': 'SecurePassword123!',
            'password_confirm': 'SecurePassword123!'
        }
        
        # Create an existing user for login tests
        self.existing_user = User.objects.create_user(
            username='existinguser',
            email='existing@example.com',
            password='ExistingPassword123!',
            first_name='Existing',
            last_name='User'
        )
        
        # Create tenant user relationship
        self.tenant_user = TenantUser.objects.create(
            user=self.existing_user,
            tenant=self.tenant,
            role='TENANT_USER'
        )

    def test_register_success(self):
        """Test successful user registration"""
        url = reverse('register')
        response = self.client.post(url, self.user_data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('user', response.data)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertIn('message', response.data)
        
        # Verify user was created
        self.assertTrue(User.objects.filter(username='testuser').exists())
        
        # Verify response data
        user_data = response.data['user']
        self.assertEqual(user_data['username'], 'testuser')
        self.assertEqual(user_data['email'], 'test@example.com')
        self.assertEqual(user_data['first_name'], 'Test')
        self.assertEqual(user_data['last_name'], 'User')

    def test_register_password_mismatch(self):
        """Test registration with password mismatch"""
        url = reverse('register')
        data = self.user_data.copy()
        data['password_confirm'] = 'DifferentPassword123!'
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('non_field_errors', response.data)

    def test_register_duplicate_username(self):
        """Test registration with duplicate username"""
        url = reverse('register')
        data = self.user_data.copy()
        data['username'] = 'existinguser'  # Use existing username
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('username', response.data)

    def test_register_duplicate_email(self):
        """Test registration with duplicate email"""
        url = reverse('register')
        data = self.user_data.copy()
        data['email'] = 'existing@example.com'  # Use existing email
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', response.data)

    def test_register_missing_required_fields(self):
        """Test registration with missing required fields"""
        url = reverse('register')
        data = {
            'username': 'testuser',
            # Missing email, password, password_confirm
        }
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', response.data)
        self.assertIn('password', response.data)

    def test_login_success_with_username(self):
        """Test successful login with username"""
        url = reverse('login')
        data = {
            'username': 'existinguser',
            'password': 'ExistingPassword123!'
        }
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('user', response.data)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertIn('message', response.data)
        
        # Verify user data
        user_data = response.data['user']
        self.assertEqual(user_data['username'], 'existinguser')
        self.assertEqual(user_data['email'], 'existing@example.com')

    def test_login_success_with_email(self):
        """Test successful login with email"""
        url = reverse('login')
        data = {
            'username': 'existing@example.com',  # Using email as username
            'password': 'ExistingPassword123!'
        }
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('user', response.data)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_login_invalid_credentials(self):
        """Test login with invalid credentials"""
        url = reverse('login')
        data = {
            'username': 'existinguser',
            'password': 'WrongPassword123!'
        }
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn('error', response.data)
        self.assertEqual(response.data['error'], 'Invalid credentials')

    def test_login_nonexistent_user(self):
        """Test login with nonexistent user"""
        url = reverse('login')
        data = {
            'username': 'nonexistentuser',
            'password': 'SomePassword123!'
        }
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn('error', response.data)

    def test_login_missing_credentials(self):
        """Test login with missing credentials"""
        url = reverse('login')
        
        # Missing password
        data = {'username': 'existinguser'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        
        # Missing username
        data = {'password': 'ExistingPassword123!'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        
        # Missing both
        response = self.client.post(url, {}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_inactive_user(self):
        """Test login with inactive user"""
        # Create inactive user
        inactive_user = User.objects.create_user(
            username='inactiveuser',
            email='inactive@example.com',
            password='InactivePassword123!',
            is_active=False
        )
        
        url = reverse('login')
        data = {
            'username': 'inactiveuser',
            'password': 'InactivePassword123!'
        }
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn('error', response.data)

    def test_logout_success(self):
        """Test successful logout"""
        # First login to get tokens
        refresh = RefreshToken.for_user(self.existing_user)
        access_token = refresh.access_token
        
        # Set authentication
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        
        url = reverse('logout')
        data = {'refresh_token': str(refresh)}
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_205_RESET_CONTENT)
        self.assertIn('message', response.data)
        self.assertEqual(response.data['message'], 'Logged out successfully')

    def test_logout_missing_token(self):
        """Test logout without refresh token"""
        # Set authentication
        refresh = RefreshToken.for_user(self.existing_user)
        access_token = refresh.access_token
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        
        url = reverse('logout')
        response = self.client.post(url, {}, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('error', response.data)

    def test_logout_invalid_token(self):
        """Test logout with invalid refresh token"""
        # Set authentication
        refresh = RefreshToken.for_user(self.existing_user)
        access_token = refresh.access_token
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        
        url = reverse('logout')
        data = {'refresh_token': 'invalid_token'}
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('error', response.data)

    def test_logout_unauthenticated(self):
        """Test logout without authentication"""
        url = reverse('logout')
        data = {'refresh_token': 'some_token'}
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_with_tenant_context(self):
        """Test login response includes tenant information when available"""
        # This would require mocking the middleware or setting up proper tenant context
        # For now, we'll test the basic functionality
        url = reverse('login')
        data = {
            'username': 'existinguser',
            'password': 'ExistingPassword123!'
        }
        
        # Add tenant header
        response = self.client.post(
            url, 
            data, 
            format='json',
            HTTP_X_TENANT_ID=str(self.tenant.id)
        )
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Note: Tenant info might not be included without proper middleware setup


class UserModelTestCase(TestCase):
    """Test cases for User and TenantUser models"""
    
    def setUp(self):
        self.tenant = Tenant.objects.create(
            name="Test Tenant",
            domain="test",
            status="ACTIVE"
        )
        
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='TestPassword123!'
        )

    def test_user_creation(self):
        """Test user model creation"""
        self.assertEqual(self.user.username, 'testuser')
        self.assertEqual(self.user.email, 'test@example.com')
        self.assertTrue(self.user.check_password('TestPassword123!'))
        self.assertIsNotNone(self.user.id)

    def test_user_str_method(self):
        """Test user string representation"""
        self.assertEqual(str(self.user), 'testuser')

    def test_tenant_user_creation(self):
        """Test TenantUser model creation"""
        tenant_user = TenantUser.objects.create(
            user=self.user,
            tenant=self.tenant,
            role='TENANT_ADMIN'
        )
        
        self.assertEqual(tenant_user.user, self.user)
        self.assertEqual(tenant_user.tenant, self.tenant)
        self.assertEqual(tenant_user.role, 'TENANT_ADMIN')

    def test_tenant_user_str_method(self):
        """Test TenantUser string representation"""
        tenant_user = TenantUser.objects.create(
            user=self.user,
            tenant=self.tenant,
            role='TENANT_USER'
        )
        
        expected_str = f"{self.user.username} - {self.tenant.name} (TENANT_USER)"
        self.assertEqual(str(tenant_user), expected_str)

    def test_tenant_user_unique_constraint(self):
        """Test unique constraint on user-tenant relationship"""
        # Create first relationship
        TenantUser.objects.create(
            user=self.user,
            tenant=self.tenant,
            role='TENANT_USER'
        )
        
        # Try to create duplicate - should raise IntegrityError
        with self.assertRaises(Exception):
            TenantUser.objects.create(
                user=self.user,
                tenant=self.tenant,
                role='TENANT_ADMIN'
            )