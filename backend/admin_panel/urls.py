from django.urls import path
from . import views

app_name = 'admin_panel'

urlpatterns = [
    # Admin dashboard
    path('dashboard/', views.AdminDashboardView.as_view(), name='admin_dashboard'),
    
    # Admin management endpoints
    path('tenants/', views.AdminTenantListView.as_view(), name='admin_tenants'),
    path('users/', views.AdminUserListView.as_view(), name='admin_users'),
    path('subscriptions/', views.AdminSubscriptionListView.as_view(), name='admin_subscriptions'),
    path('transactions/', views.AdminTransactionListView.as_view(), name='admin_transactions'),
]