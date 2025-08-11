import uuid
from django.shortcuts import get_object_or_404
from django.core.paginator import Paginator
from django.db.models import Q, Sum
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from tenants.models import Tenant
from .models import PaymentTransaction
from decimal import Decimal
from users.permissions import IsTenantAdmin
from utils.tenant_access import validate_tenant_access, get_tenant_from_jwt, serialize_transaction_data, get_tenant_balance_data
import time

# Create your views here.

class TenantBalanceView(APIView):
    """Get tenant balance and recent transactions"""
    permission_classes = [IsAuthenticated, IsTenantAdmin]
    
    def get(self, request, tenant_id):
        tenant, error_response = validate_tenant_access(request, tenant_id)
        if error_response:
            return error_response
        
        return Response(get_tenant_balance_data(tenant))


class PaymentTransactionListView(APIView):
    """Get paginated list of payment transactions for a tenant"""
    permission_classes = [IsAuthenticated, IsTenantAdmin]
    
    def get(self, request, tenant_id):
        tenant, error_response = validate_tenant_access(request, tenant_id)
        if error_response:
            return error_response
        
        # Filter parameters
        transaction_type = request.GET.get('type')
        status_filter = request.GET.get('status')
        payment_method = request.GET.get('payment_method')
        
        # Build query
        transactions = tenant.payment_transactions.all()
        
        if transaction_type:
            transactions = transactions.filter(transaction_type=transaction_type)
        if status_filter:
            transactions = transactions.filter(status=status_filter)
        if payment_method:
            transactions = transactions.filter(payment_method=payment_method)
        
        # Pagination
        page = request.GET.get('page', 1)
        paginator = Paginator(transactions, 20)
        page_obj = paginator.get_page(page)
        
        return Response({
            'transactions': serialize_transaction_data(page_obj),
            'pagination': {
                'current_page': page_obj.number,
                'total_pages': paginator.num_pages,
                'total_count': paginator.count,
                'has_next': page_obj.has_next(),
                'has_previous': page_obj.has_previous(),
            }
        })


class PaymentTransactionCreateView(APIView):
    """Create a new payment transaction"""
    permission_classes = [IsAuthenticated, IsTenantAdmin]
    
    def post(self, request, tenant_id):
        tenant, error_response = validate_tenant_access(request, tenant_id)
        if error_response:
            return error_response
        
        try:
            
            # Validate required fields
            required_fields = ['transaction_type', 'amount', 'payment_method']
            for field in required_fields:
                if field not in request.data:
                    return Response({'error': f'{field} is required'}, status=status.HTTP_400_BAD_REQUEST)
            
            # Extract data
            transaction_type = request.data.get('transaction_type')
            amount = Decimal(str(request.data.get('amount')))
            payment_method = request.data.get('payment_method')
            transaction_status = request.data.get('status', 'completed')
            # reference_id is auto-generated, not accepted from user input
            
            # Validate transaction type
            valid_types = [choice[0] for choice in PaymentTransaction.TRANSACTION_TYPES]
            if transaction_type not in valid_types:
                return Response({'error': 'Invalid transaction type'}, status=status.HTTP_400_BAD_REQUEST)
            
            # Validate payment method
            valid_methods = [choice[0] for choice in PaymentTransaction.PAYMENT_METHODS]
            if payment_method not in valid_methods:
                return Response({'error': 'Invalid payment method'}, status=status.HTTP_400_BAD_REQUEST)
            
            # Check if tenant can be charged (for negative amounts)
            if amount < 0 and not tenant.can_charge(abs(amount)):
                return Response({
                    'error': 'Insufficient balance. Transaction would exceed credit limit.',
                    'current_balance': str(tenant.current_balance),
                    'credit_limit': str(tenant.credit_limit),
                    'available_balance': str(tenant.available_balance)
                }, status=status.HTTP_400_BAD_REQUEST)
            
            time.sleep(5)
            
            # Create transaction
            transaction = PaymentTransaction.create_transaction(
                tenant=tenant,
                transaction_type=transaction_type,
                amount=amount,
                status=transaction_status,
                payment_method=payment_method
            )
            
            return Response({
                'id': transaction.id,
                'transaction_type': transaction.transaction_type,
                'status': transaction.status,
                'amount': str(transaction.amount),
                'payment_method': transaction.payment_method,
                'reference_id': transaction.reference_id,
                'balance_before': str(transaction.balance_before),
                'balance_after': str(transaction.balance_after),
                'created_at': transaction.created_at.isoformat(),
                'tenant_balance': str(tenant.current_balance)
            }, status=status.HTTP_201_CREATED)
            
        except ValueError as e:
            return Response({'error': 'Invalid amount format'}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class PaymentTransactionDetailView(APIView):
    """Get details of a specific payment transaction"""
    permission_classes = [IsAuthenticated, IsTenantAdmin]
    
    def get(self, request, tenant_id, transaction_id):
        tenant, error_response = validate_tenant_access(request, tenant_id)
        if error_response:
            return error_response
        
        transaction = get_object_or_404(PaymentTransaction, id=transaction_id, tenant=tenant)
        
        # Double-check transaction belongs to the requested tenant
        if transaction.tenant.id != tenant.id:
            return Response({'error': 'Transaction does not belong to this tenant'}, status=status.HTTP_403_FORBIDDEN)
        
        return Response({
            'id': transaction.id,
            'tenant_id': str(tenant.id),
            'tenant_name': tenant.name,
            'transaction_type': transaction.transaction_type,
            'status': transaction.status,
            'amount': str(transaction.amount),
            'payment_method': transaction.payment_method,
            'reference_id': transaction.reference_id,
            'balance_before': str(transaction.balance_before),
            'balance_after': str(transaction.balance_after),
            'created_at': transaction.created_at.isoformat(),
        })


class PaymentMethodsChoicesView(APIView):
    """Get available payment methods and transaction types"""
    permission_classes = [IsAuthenticated,]
    
    def get(self, request):
        return Response({
            'transaction_types': PaymentTransaction.TRANSACTION_TYPES,
            'payment_methods': PaymentTransaction.PAYMENT_METHODS,
            'status_choices': PaymentTransaction.STATUS_CHOICES,
        })


class MyBalanceView(APIView):
    """Get current user's tenant balance using JWT context"""
    permission_classes = [IsAuthenticated, IsTenantAdmin]
    
    def get(self, request):
        tenant, error_response = get_tenant_from_jwt(request)
        if error_response:
            return error_response
        
        return Response(get_tenant_balance_data(tenant))


class MyTransactionsView(APIView):
    """Get current user's tenant transactions using JWT context"""
    permission_classes = [IsAuthenticated, IsTenantAdmin]
    
    def get(self, request):
        tenant, error_response = get_tenant_from_jwt(request)
        if error_response:
            return error_response
        
        # Filter parameters
        transaction_type = request.GET.get('type')
        status_filter = request.GET.get('status')
        payment_method = request.GET.get('payment_method')
        
        # Build query
        transactions = tenant.payment_transactions.all()
        
        if transaction_type:
            transactions = transactions.filter(transaction_type=transaction_type)
        if status_filter:
            transactions = transactions.filter(status=status_filter)
        if payment_method:
            transactions = transactions.filter(payment_method=payment_method)
        
        # Pagination
        page = request.GET.get('page', 1)
        paginator = Paginator(transactions, 20)
        page_obj = paginator.get_page(page)
        
        return Response({
            'transactions': serialize_transaction_data(page_obj),
            'pagination': {
                'current_page': page_obj.number,
                'total_pages': paginator.num_pages,
                'total_count': paginator.count,
                'has_next': page_obj.has_next(),
                'has_previous': page_obj.has_previous(),
            }
        })


