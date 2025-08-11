"""
Utility functions for tenant access validation and JWT context extraction
"""
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from tenants.models import Tenant
from users.jwt_serializers import get_user_context_from_request


def validate_tenant_access(request, tenant_id):
    """
    Validate that the user has access to the specified tenant
    
    Args:
        request: DRF request object
        tenant_id: UUID of the tenant to validate access for
        
    Returns:
        tuple: (tenant_object, error_response)
        - If successful: (Tenant object, None)
        - If failed: (None, Response object with error)
    """
    try:
        tenant = get_object_or_404(Tenant, id=tenant_id)
        
        # Verify user has access to this tenant
        if not request.user.tenant_users.filter(tenant_id=tenant_id).exists():
            return None, Response(
                {'error': 'Access denied to this tenant'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        return tenant, None
        
    except Exception as e:
        return None, Response(
            {'error': str(e)}, 
            status=status.HTTP_400_BAD_REQUEST
        )


def get_tenant_from_jwt(request):
    """
    Extract tenant_id from JWT token and validate access
    
    Args:
        request: DRF request object
        
    Returns:
        tuple: (tenant_object, error_response)
        - If successful: (Tenant object, None)
        - If failed: (None, Response object with error)
    """
    try:
        user_context = get_user_context_from_request(request)
        tenant_id = user_context.get('tenant_id')
        
        if not tenant_id:
            return None, Response(
                {'error': 'tenant_id not found in token'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        return validate_tenant_access(request, tenant_id)
        
    except Exception as e:
        return None, Response(
            {'error': str(e)}, 
            status=status.HTTP_400_BAD_REQUEST
        )


def serialize_transaction_data(transactions):
    """
    Serialize transaction data consistently across the application
    
    Args:
        transactions: QuerySet or list of PaymentTransaction objects
        
    Returns:
        list: Serialized transaction data
    """
    transactions_data = []
    for txn in transactions:
        transactions_data.append({
            'id': txn.id,
            'transaction_type': txn.transaction_type,
            'status': txn.status,
            'amount': str(txn.amount),
            'payment_method': txn.payment_method,
            'reference_id': txn.reference_id,
            'balance_before': str(txn.balance_before),
            'balance_after': str(txn.balance_after),
            'created_at': txn.created_at.isoformat(),
        })
    return transactions_data


def serialize_admin_transaction_data(transactions):
    """
    Serialize transaction data for admin views with additional tenant info
    
    Args:
        transactions: QuerySet or list of PaymentTransaction objects
        
    Returns:
        list: Serialized transaction data with tenant information
    """
    transactions_data = []
    for txn in transactions:
        transactions_data.append({
            'id': txn.id,
            'tenant_id': str(txn.tenant.id),
            'tenant_name': txn.tenant.name,
            'tenant_domain': txn.tenant.domain,
            'transaction_type': txn.transaction_type,
            'status': txn.status,
            'amount': str(txn.amount),
            'payment_method': txn.payment_method,
            'reference_id': txn.reference_id,
            'balance_before': str(txn.balance_before),
            'balance_after': str(txn.balance_after),
            'created_at': txn.created_at.isoformat(),
        })
    return transactions_data


def get_tenant_balance_data(tenant):
    """
    Get comprehensive tenant balance data
    
    Args:
        tenant: Tenant object
        
    Returns:
        dict: Complete balance data including totals and recent transactions
    """
    from django.db.models import Q, Sum
    
    # Get recent transactions
    recent_transactions = tenant.payment_transactions.all()[:10]
    
    # Calculate totals by type
    totals = tenant.payment_transactions.filter(status='completed').aggregate(
        total_payments=Sum('amount', filter=Q(transaction_type='payment')) or 0,
        total_charges=Sum('amount', filter=Q(transaction_type='charge')) or 0,
        total_refunds=Sum('amount', filter=Q(transaction_type='refund')) or 0,
    )
    
    return {
        'tenant_id': str(tenant.id),
        'tenant_name': tenant.name,
        'current_balance': str(tenant.current_balance),
        'credit_limit': str(tenant.credit_limit),
        'available_balance': str(tenant.available_balance),
        'is_overdue': tenant.is_overdue,
        'totals': {
            'total_payments': str(totals['total_payments'] or 0),
            'total_charges': str(totals['total_charges'] or 0),
            'total_refunds': str(totals['total_refunds'] or 0),
        },
        'recent_transactions': serialize_transaction_data(recent_transactions)
    }