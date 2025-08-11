from django.shortcuts import get_object_or_404
from django.core.paginator import Paginator
from django.db.models import Q, Sum, Count
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from tenants.models import Tenant
from users.models import User, TenantUser
from subscriptions.models import Subscription
from billing.models import PaymentTransaction
from decimal import Decimal



class AdminTenantListView(APIView):
    """Admin view to manage all tenants"""
    permission_classes = [IsAuthenticated,IsAdminUser]
    
    def get(self, request):
        try:
            # Filter parameters
            search = request.GET.get('search', '')
            status_filter = request.GET.get('status')
            
            # Build query
            tenants = Tenant.objects.all()
            
            if search:
                tenants = tenants.filter(
                    Q(name__icontains=search) | 
                    Q(domain__icontains=search)
                )
            
            if status_filter:
                tenants = tenants.filter(status=status_filter)
            
            # Add aggregated data
            tenants = tenants.annotate(
                user_count=Count('users'),
                transaction_count=Count('payment_transactions'),
                total_payments=Sum('payment_transactions__amount', filter=Q(payment_transactions__transaction_type='payment', payment_transactions__status='completed')),
                total_charges=Sum('payment_transactions__amount', filter=Q(payment_transactions__transaction_type='charge', payment_transactions__status='completed'))
            ).order_by('-created_at')
            
            # Pagination
            page = request.GET.get('page', 1)
            paginator = Paginator(tenants, 20)
            page_obj = paginator.get_page(page)
            
            tenants_data = []
            for tenant in page_obj:
                tenants_data.append({
                    'id': str(tenant.id),
                    'name': tenant.name,
                    'domain': tenant.domain,
                    'status': tenant.status,
                    'max_users': tenant.max_users,
                    'current_balance': str(tenant.current_balance),
                    'credit_limit': str(tenant.credit_limit),
                    'available_balance': str(tenant.available_balance),
                    'is_overdue': tenant.is_overdue,
                    'user_count': tenant.user_count or 0,
                    'transaction_count': tenant.transaction_count or 0,
                    'total_payments': str(tenant.total_payments or 0),
                    'total_charges': str(tenant.total_charges or 0),
                    'website': tenant.website,
                    'features': tenant.features,
                    'created_at': tenant.created_at.isoformat(),
                    'updated_at': tenant.updated_at.isoformat(),
                    'activated_at': tenant.activated_at.isoformat() if tenant.activated_at else None,
                    'suspended_at': tenant.suspended_at.isoformat() if tenant.suspended_at else None,
                    'cancelled_at': tenant.cancelled_at.isoformat() if tenant.cancelled_at else None,
                })
            
            return Response({
                'tenants': tenants_data,
                'pagination': {
                    'current_page': page_obj.number,
                    'total_pages': paginator.num_pages,
                    'total_count': paginator.count,
                    'has_next': page_obj.has_next(),
                    'has_previous': page_obj.has_previous(),
                },
                'filters': {
                    'status_choices': Tenant.STATUS_CHOICES,
                }
            })
            
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class AdminUserListView(APIView):
    """Admin view to manage all users"""
    permission_classes = [IsAuthenticated,IsAdminUser]
    
    def get(self, request):
        try:
            # Filter parameters
            search = request.GET.get('search', '')
            role_filter = request.GET.get('role')
            tenant_id = request.GET.get('tenant_id')
            
            # Build query for TenantUser relationships
            tenant_users = TenantUser.objects.select_related('user', 'tenant').all()
            
            if search:
                tenant_users = tenant_users.filter(
                    Q(user__username__icontains=search) |
                    Q(user__email__icontains=search) |
                    Q(user__first_name__icontains=search) |
                    Q(user__last_name__icontains=search)
                )
            
            if role_filter:
                tenant_users = tenant_users.filter(role=role_filter)
            
            if tenant_id:
                tenant_users = tenant_users.filter(tenant_id=tenant_id)
            
            tenant_users = tenant_users.order_by('-created_at')
            
            # Pagination
            page = request.GET.get('page', 1)
            paginator = Paginator(tenant_users, 20)
            page_obj = paginator.get_page(page)
            
            users_data = []
            for tenant_user in page_obj:
                users_data.append({
                    'id': str(tenant_user.id),
                    'user_id': str(tenant_user.user.id),
                    'username': tenant_user.user.username,
                    'email': tenant_user.user.email,
                    'first_name': tenant_user.user.first_name,
                    'last_name': tenant_user.user.last_name,
                    'is_active': tenant_user.user.is_active,
                    'is_staff': tenant_user.user.is_staff,
                    'is_superuser': tenant_user.user.is_superuser,
                    'role': tenant_user.role,
                    'tenant_id': str(tenant_user.tenant.id) if tenant_user.tenant else None,
                    'tenant_name': tenant_user.tenant.name if tenant_user.tenant else None,
                    'tenant_domain': tenant_user.tenant.domain if tenant_user.tenant else None,
                    'user_created_at': tenant_user.user.created_at.isoformat(),
                    'tenant_user_created_at': tenant_user.created_at.isoformat(),
                    'last_login': tenant_user.user.last_login.isoformat() if tenant_user.user.last_login else None,
                })
            
            return Response({
                'users': users_data,
                'pagination': {
                    'current_page': page_obj.number,
                    'total_pages': paginator.num_pages,
                    'total_count': paginator.count,
                    'has_next': page_obj.has_next(),
                    'has_previous': page_obj.has_previous(),
                },
                'filters': {
                    'role_choices': TenantUser.ROLE_CHOICES,
                }
            })
            
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class AdminSubscriptionListView(APIView):
    """Admin view to manage all subscriptions"""
    permission_classes = [IsAuthenticated,IsAdminUser]
    
    def get(self, request):
        try:
            # Filter parameters
            search = request.GET.get('search', '')
            status_filter = request.GET.get('status')
            tenant_id = request.GET.get('tenant_id')
            
            # Build query
            subscriptions = Subscription.objects.select_related('tenant', 'plan').all()
            
            if search:
                subscriptions = subscriptions.filter(
                    Q(tenant__name__icontains=search) |
                    Q(tenant__domain__icontains=search) |
                    Q(plan__name__icontains=search)
                )
            
            if status_filter:
                subscriptions = subscriptions.filter(status=status_filter)
            
            if tenant_id:
                subscriptions = subscriptions.filter(tenant_id=tenant_id)
            
            subscriptions = subscriptions.order_by('-created_at')
            
            # Pagination
            page = request.GET.get('page', 1)
            paginator = Paginator(subscriptions, 20)
            page_obj = paginator.get_page(page)
            
            subscriptions_data = []
            for subscription in page_obj:
                subscriptions_data.append({
                    'id': str(subscription.id),
                    'tenant_id': str(subscription.tenant.id),
                    'tenant_name': subscription.tenant.name,
                    'tenant_domain': subscription.tenant.domain,
                    'plan_name': subscription.plan.name,
                    'status': subscription.status,
                    'price': str(subscription.plan.price),
                    'billing_cycle': f"{subscription.plan.duration_days} days",
                    'features': subscription.plan.features,
                    'max_users': subscription.plan.max_users,
                    'start_date': subscription.start_date.isoformat(),
                    'end_date': subscription.end_date.isoformat(),
                    'auto_renew': subscription.auto_renew,
                    'created_at': subscription.created_at.isoformat(),
                    'updated_at': subscription.updated_at.isoformat(),
                })
            
            return Response({
                'subscriptions': subscriptions_data,
                'pagination': {
                    'current_page': page_obj.number,
                    'total_pages': paginator.num_pages,
                    'total_count': paginator.count,
                    'has_next': page_obj.has_next(),
                    'has_previous': page_obj.has_previous(),
                },
                'filters': {
                    'status_choices': Subscription.STATUS_CHOICES,
                }
            })
            
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class AdminTransactionListView(APIView):
    """Admin view to manage all payment transactions"""
    permission_classes = [IsAuthenticated,IsAdminUser]
    
    def get(self, request):
        try:
            # Filter parameters
            search = request.GET.get('search', '')
            transaction_type = request.GET.get('type')
            status_filter = request.GET.get('status')
            payment_method = request.GET.get('payment_method')
            tenant_id = request.GET.get('tenant_id')
            
            # Build query
            transactions = PaymentTransaction.objects.select_related('tenant').all()
            
            if search:
                transactions = transactions.filter(
                    Q(tenant__name__icontains=search) |
                    Q(tenant__domain__icontains=search) |
                    Q(description__icontains=search) |
                    Q(reference_id__icontains=search)
                )
            
            if transaction_type:
                transactions = transactions.filter(transaction_type=transaction_type)
            
            if status_filter:
                transactions = transactions.filter(status=status_filter)
            
            if payment_method:
                transactions = transactions.filter(payment_method=payment_method)
            
            if tenant_id:
                transactions = transactions.filter(tenant_id=tenant_id)
            
            transactions = transactions.order_by('-created_at')
            
            # Pagination
            page = request.GET.get('page', 1)
            paginator = Paginator(transactions, 50)
            page_obj = paginator.get_page(page)
            
            from utils.tenant_access import serialize_admin_transaction_data
            transactions_data = serialize_admin_transaction_data(page_obj)
            
            # Calculate summary statistics
            summary = PaymentTransaction.objects.filter(status='completed').aggregate(
                total_payments=Sum('amount', filter=Q(transaction_type='payment')) or 0,
                total_charges=Sum('amount', filter=Q(transaction_type='charge')) or 0,
                total_refunds=Sum('amount', filter=Q(transaction_type='refund')) or 0,
                total_credits=Sum('amount', filter=Q(transaction_type='credit')) or 0,
                total_adjustments=Sum('amount', filter=Q(transaction_type='adjustment')) or 0,
                total_transactions=Count('id'),
            )
            
            return Response({
                'transactions': transactions_data,
                'pagination': {
                    'current_page': page_obj.number,
                    'total_pages': paginator.num_pages,
                    'total_count': paginator.count,
                    'has_next': page_obj.has_next(),
                    'has_previous': page_obj.has_previous(),
                },
                'summary': {
                    'total_payments': str(summary['total_payments'] or 0),
                    'total_charges': str(summary['total_charges'] or 0),
                    'total_refunds': str(summary['total_refunds'] or 0),
                    'total_credits': str(summary['total_credits'] or 0),
                    'total_adjustments': str(summary['total_adjustments'] or 0),
                    'total_transactions': summary['total_transactions'],
                    'net_amount': str((summary['total_payments'] or 0) + (summary['total_charges'] or 0) + (summary['total_refunds'] or 0) + (summary['total_credits'] or 0) + (summary['total_adjustments'] or 0)),
                },
                'filters': {
                    'transaction_types': PaymentTransaction.TRANSACTION_TYPES,
                    'status_choices': PaymentTransaction.STATUS_CHOICES,
                    'payment_methods': PaymentTransaction.PAYMENT_METHODS,
                }
            })
            
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class AdminDashboardView(APIView):
    """Admin dashboard with overview statistics"""
    permission_classes = [IsAuthenticated,IsAdminUser]
    
    def get(self, request):
        try:
            # Get overview statistics
            tenant_stats = Tenant.objects.aggregate(
                total_tenants=Count('id'),
                active_tenants=Count('id', filter=Q(status='ACTIVE')),
                suspended_tenants=Count('id', filter=Q(status='SUSPENDED')),
                cancelled_tenants=Count('id', filter=Q(status='CANCELLED')),
                pending_tenants=Count('id', filter=Q(status='PENDING')),
            )
            
            user_stats = TenantUser.objects.aggregate(
                total_users=Count('id'),
                admin_users=Count('id', filter=Q(role='TENANT_ADMIN')),
                regular_users=Count('id', filter=Q(role='TENANT_USER')),
            )
            
            subscription_stats = Subscription.objects.aggregate(
                total_subscriptions=Count('id'),
                active_subscriptions=Count('id', filter=Q(status='active')),
                cancelled_subscriptions=Count('id', filter=Q(status='cancelled')),
                trial_subscriptions=Count('id', filter=Q(status='trialing')),
            )
            
            transaction_stats = PaymentTransaction.objects.filter(status='completed').aggregate(
                total_transactions=Count('id'),
                total_revenue=Sum('amount', filter=Q(transaction_type='payment')) or 0,
                total_charges=Sum('amount', filter=Q(transaction_type='charge')) or 0,
                total_refunds=Sum('amount', filter=Q(transaction_type='refund')) or 0,
            )
            
            # Recent activity
            recent_tenants = Tenant.objects.order_by('-created_at')[:5]
            recent_transactions = PaymentTransaction.objects.select_related('tenant').order_by('-created_at')[:10]
            
            recent_tenants_data = []
            for tenant in recent_tenants:
                recent_tenants_data.append({
                    'id': str(tenant.id),
                    'name': tenant.name,
                    'domain': tenant.domain,
                    'status': tenant.status,
                    'created_at': tenant.created_at.isoformat(),
                })
            
            recent_transactions_data = []
            for txn in recent_transactions:
                recent_transactions_data.append({
                    'id': txn.id,
                    'tenant_name': txn.tenant.name,
                    'transaction_type': txn.transaction_type,
                    'amount': str(txn.amount),
                    'status': txn.status,
                    'created_at': txn.created_at.isoformat(),
                })
            
            return Response({
                'tenant_stats': tenant_stats,
                'user_stats': user_stats,
                'subscription_stats': subscription_stats,
                'transaction_stats': {
                    'total_transactions': transaction_stats['total_transactions'],
                    'total_revenue': str(transaction_stats['total_revenue'] or 0),
                    'total_charges': str(transaction_stats['total_charges'] or 0),
                    'total_refunds': str(transaction_stats['total_refunds'] or 0),
                    'net_revenue': str((transaction_stats['total_revenue'] or 0) + (transaction_stats['total_charges'] or 0) + (transaction_stats['total_refunds'] or 0)),
                },
                'recent_activity': {
                    'recent_tenants': recent_tenants_data,
                    'recent_transactions': recent_transactions_data,
                }
            })
            
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
