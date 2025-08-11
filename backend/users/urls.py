from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import  RegisterView, LoginView, LogoutView ,RegisterTenantUser ,TokenRefreshView

router = DefaultRouter()



urlpatterns = [
    path('', include(router.urls)),
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/logout/', LogoutView.as_view(), name='logout'),

    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'), 
    path('tenant_user/', RegisterTenantUser.as_view(), name='register_tenant_user'),
]