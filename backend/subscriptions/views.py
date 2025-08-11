from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from django.utils import timezone
from datetime import timedelta
from .models import SubscriptionPlan, Subscription
from .serializers import SubscriptionPlanSerializer, SubscriptionSerializer
from users.permissions import IsTenantAdmin
from users.jwt_serializers import get_user_context_from_request
from rest_framework.views import APIView
from tenants.models import Tenant
from utils.tenant_access import get_tenant_from_jwt
from billing.models import PaymentTransaction
from django.db import transaction


class SubscriptionPlanViewSet(viewsets.ModelViewSet):
    queryset = SubscriptionPlan.objects.all() 
    serializer_class = SubscriptionPlanSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_permissions(self):
        """
        Permission structure:
        - Super User: Full CRUD on plans
        - Tenant Admin: Read-only access to active plans
        - Tenant User: No access at all
        """
        if self.action in ['create', 'update', 'partial_update', 'destroy', 'activate', 'deactivate']:
            # Only superusers can manage plans (CRUD operations)
            permission_classes = [permissions.IsAuthenticated, permissions.IsAdminUser]
        else:
            # For viewing plans, we'll handle permissions in get_queryset and list method
            permission_classes = [permissions.IsAuthenticated]
        return [permission() for permission in permission_classes]
    
    def get_queryset(self):
        from users.jwt_serializers import get_user_context_from_request

        roles = get_user_context_from_request(self.request)
        role_level = roles.get('role_level', 0)

        if role_level == 3:
            return SubscriptionPlan.objects.all()
        
        if role_level == 20:
            return SubscriptionPlan.objects.filter(deactived_at__isnull=True)

        return SubscriptionPlan.objects.none()
    
    @action(detail=True, methods=['post'])
    def activate(self, request, pk=None):
        """Activate a subscription plan"""
        plan = self.get_object()
        
        if plan.deactived_at is None:
            return Response({
                'message': 'Plan is already active',
                'plan': SubscriptionPlanSerializer(plan).data
            })
        
        plan.deactived_at = None
        plan.save()
        
        return Response({
            'message': 'Plan activated successfully',
            'plan': SubscriptionPlanSerializer(plan).data
        })
    
    @action(detail=True, methods=['post'])
    def deactivate(self, request, pk=None):
        """Deactivate a subscription plan"""
        plan = self.get_object()
        
        if plan.deactived_at is not None:
            return Response({
                'message': 'Plan is already deactivated',
                'plan': SubscriptionPlanSerializer(plan).data
            })
        
        plan.deactived_at = timezone.now()
        plan.save()
        
        return Response({
            'message': 'Plan deactivated successfully',
            'plan': SubscriptionPlanSerializer(plan).data
        })
  
class SubscribeAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsTenantAdmin]

    def _get_current_subscription(self, tenant_id):
        """Helper to get current active subscription"""
        return Subscription.objects.filter(tenant_id=tenant_id, status='active').select_related('plan').first()

    def _validate_same_plan(self, current_subscription, plan_id, error_msg):
        """Helper to validate if trying to subscribe to same active plan"""
        if current_subscription and current_subscription.plan.id == plan_id and current_subscription.end_date > timezone.now():
            return Response({
                'error': error_msg,
                'current_subscription': SubscriptionSerializer(current_subscription).data,
                'expires_at': current_subscription.end_date
            }, status=status.HTTP_400_BAD_REQUEST)
        return None

    def _create_subscription(self, plan, tenant_id, is_first_subscription=False):
        """Helper to create new subscription and update tenant"""
        # Cancel existing subscriptions
        existing_subscriptions = Subscription.objects.filter(tenant_id=tenant_id, status='active')
        if existing_subscriptions.exists():
            existing_subscriptions.update(status='cancelled', end_date=timezone.now())
        
        # Create new subscription - always active for new subscriptions
        subscription_data = {
            'plan': plan.id,
            'tenant': tenant_id,
            'status': 'active',  
            'start_date': timezone.now(),
            'end_date': timezone.now() + timedelta(days=plan.duration_days or 30)
        }
        
        serializer = SubscriptionSerializer(data=subscription_data)
        serializer.is_valid(raise_exception=True)
        subscription = serializer.save()

        # Update tenant with new plan features
        tenant = Tenant.objects.get(id=tenant_id)
        tenant.max_users = plan.max_users
        tenant.features = plan.features
        
        # Always activate tenant when subscribing to any plan
        tenant.status = 'ACTIVE'  # Activate tenant on any subscription
            
        tenant.save()
        
        return subscription

    def get(self, request):
        """Get current active subscription"""
        tenant, error_response = get_tenant_from_jwt(request)
        if error_response:
            return error_response

        current_subscription = self._get_current_subscription(tenant.id)
        return Response({
            'subscription': SubscriptionSerializer(current_subscription).data if current_subscription else None,
            'message': 'Current subscription retrieved successfully' if current_subscription else 'No active subscription found'
        })

    def post(self, request):
        """Subscribe to a new plan"""
        plan_id = request.data.get('plan_id')
        if not plan_id:
            return Response({'error': 'plan_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        tenant, error_response = get_tenant_from_jwt(request)
        if error_response:
            return error_response
        
        tenant_id = tenant.id

        try:
            plan = SubscriptionPlan.objects.get(id=plan_id, deactived_at__isnull=True)
        except SubscriptionPlan.DoesNotExist:
            return Response({'error': 'Plan not found or deactivated'}, status=status.HTTP_404_NOT_FOUND)

        current_subscription = self._get_current_subscription(tenant_id)
        validation_error = self._validate_same_plan(current_subscription, plan_id, 'You already have an active subscription to this plan')
        if validation_error:
            return validation_error

        # Check if tenant has sufficient balance to subscribe to the plan
        if not tenant.can_charge(plan.price):
            return Response({
                'error': 'Insufficient balance to subscribe to this plan',
                'required_amount': float(plan.price),
                'current_balance': float(tenant.current_balance),
                'available_balance': float(tenant.available_balance),
                'credit_limit': float(tenant.credit_limit)
            }, status=status.HTTP_400_BAD_REQUEST)

        # Check if this is the first subscription for this tenant
        has_any_subscription = Subscription.objects.filter(tenant_id=tenant_id).exists()
        is_first_subscription = not has_any_subscription

        # Use database transaction to ensure atomicity
        with transaction.atomic():
            # Create payment transaction to deduct the plan price
            payment_transaction = PaymentTransaction.create_transaction(
                tenant=tenant,
                transaction_type='charge',
                amount=-plan.price,  # Negative amount for charge/deduction
                status='completed',
                payment_method='balance'  # Charge from tenant balance
            )
            
            # Refresh tenant instance to get updated balance
            tenant.refresh_from_db()
            
            # Create the subscription
            subscription = self._create_subscription(plan, tenant_id, is_first_subscription)
            
            return Response({
                'subscription': SubscriptionSerializer(subscription).data,
                'transaction': {
                    'id': payment_transaction.id,
                    'reference_id': payment_transaction.reference_id,
                    'amount_charged': float(plan.price),
                    'balance_before': float(payment_transaction.balance_before),
                    'balance_after': float(payment_transaction.balance_after)
                },
                'message': 'Subscription created successfully and amount charged to tenant balance'
            }, status=status.HTTP_201_CREATED)

    def put(self, request):
        """Switch to a different plan"""
        plan_id = request.data.get('plan_id')
        if not plan_id:
            return Response({'error': 'plan_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        tenant, error_response = get_tenant_from_jwt(request)
        if error_response:
            return error_response
        
        tenant_id = tenant.id

        try:
            plan = SubscriptionPlan.objects.get(id=plan_id, deactived_at__isnull=True)
        except SubscriptionPlan.DoesNotExist:
            return Response({'error': 'Plan not found or deactivated'}, status=status.HTTP_404_NOT_FOUND)

        current_subscription = self._get_current_subscription(tenant_id)
        validation_error = self._validate_same_plan(current_subscription, plan_id, 'You are already subscribed to this plan')
        if validation_error:
            return validation_error

        # Check if tenant has sufficient balance to switch to the new plan
        if not tenant.can_charge(plan.price):
            return Response({
                'error': 'Insufficient balance to switch to this plan',
                'required_amount': float(plan.price),
                'current_balance': float(tenant.current_balance),
                'available_balance': float(tenant.available_balance),
                'credit_limit': float(tenant.credit_limit)
            }, status=status.HTTP_400_BAD_REQUEST)

        # Use database transaction to ensure atomicity
        with transaction.atomic():
            # Create payment transaction to deduct the plan price
            payment_transaction = PaymentTransaction.create_transaction(
                tenant=tenant,
                transaction_type='charge',
                amount=-plan.price,  # Negative amount for charge/deduction
                status='completed',
                payment_method='balance'  # Charge from tenant balance
            )
            
            # Refresh tenant instance to get updated balance
            tenant.refresh_from_db()
            
            # Create the subscription (switch to new plan)
            subscription = self._create_subscription(plan, tenant_id)
            
            return Response({
                'subscription': SubscriptionSerializer(subscription).data,
                'transaction': {
                    'id': payment_transaction.id,
                    'reference_id': payment_transaction.reference_id,
                    'amount_charged': float(plan.price),
                    'balance_before': float(payment_transaction.balance_before),
                    'balance_after': float(payment_transaction.balance_after)
                },
                'message': 'Plan switched successfully and amount charged to tenant balance'
            })


class SubscriptionAnalyticsAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsTenantAdmin]

    def _get_current_subscription(self, tenant_id):
        """Helper to get current active subscription"""
        return Subscription.objects.filter(tenant_id=tenant_id, status='active').select_related('plan').first()

    def get(self, request):
        """Get detailed subscription analytics and insights"""
        tenant, error_response = get_tenant_from_jwt(request)
        if error_response:
            return error_response

        current_subscription = self._get_current_subscription(tenant.id)
        if not current_subscription:
            return Response({'error': 'No active subscription found'}, status=status.HTTP_404_NOT_FOUND)

        # Get subscription with all computed fields
        subscription_data = SubscriptionSerializer(current_subscription).data
        
        # Additional analytics
        analytics = {
            'subscription': subscription_data,
            'insights': {
                'renewal_recommended': subscription_data['days_remaining'] <= 7,
                'status_summary': self._get_status_summary(subscription_data),
                'next_billing_date': subscription_data['end_date'],
                'can_upgrade': True,  # Could add logic to check available upgrades
                'usage_status': self._get_usage_status(subscription_data['usage_percentage'])
            }
        }

        return Response(analytics)

    def _get_status_summary(self, subscription_data):
        """Generate human-readable status summary"""
        if subscription_data['is_expired']:
            return "Your subscription has expired. Please renew to continue using premium features."
        elif subscription_data['is_expiring_soon']:
            return f"Your subscription expires in {subscription_data['days_remaining']} days. Consider renewing soon."
        else:
            return f"Your subscription is active with {subscription_data['days_remaining']} days remaining."

    def _get_usage_status(self, usage_percentage):
        """Get usage status based on percentage"""
        if usage_percentage >= 90:
            return "Almost complete"
        elif usage_percentage >= 75:
            return "Mostly used"
        elif usage_percentage >= 50:
            return "Half way through"
        elif usage_percentage >= 25:
            return "Getting started"
        else:
            return "Just begun"


class SubscriptionStatusAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        """Quick subscription status check for any authenticated user"""
        user_context = get_user_context_from_request(request)
        tenant_id = user_context.get('tenant_id')

        if not tenant_id:
            return Response({'error': 'tenant_id not found in token'}, status=status.HTTP_400_BAD_REQUEST)

        current_subscription = Subscription.objects.filter(
            tenant_id=tenant_id, 
            status='active'
        ).select_related('plan').first()

        if not current_subscription:
            return Response({
                'has_subscription': False,
                'status': 'no_subscription',
                'message': 'No active subscription found'
            })

        subscription_data = SubscriptionSerializer(current_subscription).data
        
        return Response({
            'has_subscription': True,
            'status': 'active' if not subscription_data['is_expired'] else 'expired',
            'plan_name': subscription_data['plan_details']['name'],
            'days_remaining': subscription_data['days_remaining'],
            'is_expiring_soon': subscription_data['is_expiring_soon'],
            'usage_percentage': subscription_data['usage_percentage']
        })

