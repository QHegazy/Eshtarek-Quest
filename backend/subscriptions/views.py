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

    def post(self, request):
        """Subscribe to a new plan - Only Tenant Admins can subscribe"""
        plan_id = request.data.get('plan_id')
        user_context = get_user_context_from_request(request)
        tenant_id = user_context.get('tenant_id')

        if not plan_id:
            return Response({'error': 'plan_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        if not tenant_id:
            return Response({'error': 'tenant_id not found in token'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            plan = SubscriptionPlan.objects.get(id=plan_id, deactived_at__isnull=True)
        except SubscriptionPlan.DoesNotExist:
            return Response({'error': 'Plan not found or deactivated'}, status=status.HTTP_404_NOT_FOUND)

        serializer = SubscriptionSerializer(data={
            'plan': plan.id,
            'tenant': tenant_id,
            'status': 'pending',
            'start_date': timezone.now(),
            'end_date': timezone.now() + timedelta(days=plan.duration_days or 30)
        })
        serializer.is_valid(raise_exception=True)
        subscription = serializer.save()

        Tenant.objects.filter(id=tenant_id).update(
            max_users=plan.max_users,
            features=plan.features
        )

        return Response({
            'subscription': SubscriptionSerializer(subscription).data,
            'message': 'Subscription created successfully and tenant updated'
        }, status=status.HTTP_201_CREATED)

    def put(self, request, subscription_id):
        """Change the plan for an existing subscription"""
        plan_id = request.data.get('plan_id')
        user_context = get_user_context_from_request(request)
        tenant_id = user_context.get('tenant_id')

        if not plan_id:
            return Response({'error': 'plan_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            subscription = Subscription.objects.get(id=subscription_id, tenant_id=tenant_id)
        except Subscription.DoesNotExist:
            return Response({'error': 'Subscription not found'}, status=status.HTTP_404_NOT_FOUND)

        try:
            new_plan = SubscriptionPlan.objects.get(id=plan_id, deactived_at__isnull=True)
        except SubscriptionPlan.DoesNotExist:
            return Response({'error': 'New plan not found or deactivated'}, status=status.HTTP_404_NOT_FOUND)

        # Update subscription details
        subscription.plan = new_plan
        subscription.start_date = timezone.now()
        subscription.end_date = timezone.now() + timedelta(days=new_plan.duration_days or 30)
        subscription.status = 'pending'  # reset to pending if needed
        subscription.save()

        Tenant.objects.filter(id=tenant_id).update(
            max_users=new_plan.max_users,
            features=new_plan.features
        )

        return Response({
            'subscription': SubscriptionSerializer(subscription).data,
            'message': 'Subscription plan changed successfully and tenant updated'
        }, status=status.HTTP_200_OK)