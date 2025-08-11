from django.urls import path
from . import views

app_name = 'billing'

urlpatterns = [
    # Tenant balance and overview
    path('tenant/<uuid:tenant_id>/balance/', views.TenantBalanceView.as_view(), name='tenant_balance'),
    path('tenant/<uuid:tenant_id>/balance/summary/', views.TenantBalanceView.as_view(), name='tenant_balance_summary'),
    
    # Payment transactions - CRUD operations
    path('tenant/<uuid:tenant_id>/transactions/', views.PaymentTransactionListView.as_view(), name='payment_transactions_list'),
    path('tenant/<uuid:tenant_id>/transactions/create/', views.PaymentTransactionCreateView.as_view(), name='create_payment_transaction'),
    path('tenant/<uuid:tenant_id>/transactions/<int:transaction_id>/', views.PaymentTransactionDetailView.as_view(), name='payment_transaction_detail'),
    
    # Transaction filtering and search
    path('tenant/<uuid:tenant_id>/transactions/payments/', views.PaymentTransactionListView.as_view(), {'transaction_type': 'payment'}, name='payment_transactions_payments'),
    path('tenant/<uuid:tenant_id>/transactions/charges/', views.PaymentTransactionListView.as_view(), {'transaction_type': 'charge'}, name='payment_transactions_charges'),
    path('tenant/<uuid:tenant_id>/transactions/refunds/', views.PaymentTransactionListView.as_view(), {'transaction_type': 'refund'}, name='payment_transactions_refunds'),
    path('tenant/<uuid:tenant_id>/transactions/credits/', views.PaymentTransactionListView.as_view(), {'transaction_type': 'credit'}, name='payment_transactions_credits'),
    
    # Utility and configuration endpoints
    path('payment-methods/', views.PaymentMethodsChoicesView.as_view(), name='payment_methods_choices'),
    
    # Quick access endpoints (no tenant_id required - uses JWT context)
    path('my-balance/', views.MyBalanceView.as_view(), name='my_balance'),
    path('my-transactions/', views.MyTransactionsView.as_view(), name='my_transactions'),
] 