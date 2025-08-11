from rest_framework import serializers
from django.utils import timezone
from datetime import timedelta
from .models import Subscription, SubscriptionPlan


class SubscriptionPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubscriptionPlan
        fields = '__all__'


class SubscriptionSerializer(serializers.ModelSerializer):
    plan_details = SubscriptionPlanSerializer(source='plan', read_only=True)
    days_remaining = serializers.SerializerMethodField()
    is_expired = serializers.SerializerMethodField()
    is_expiring_soon = serializers.SerializerMethodField()
    usage_percentage = serializers.SerializerMethodField()
    time_until_expiry = serializers.SerializerMethodField()

    class Meta:
        model = Subscription
        fields = '__all__'

    def get_days_remaining(self, obj):
        """Calculate days remaining until subscription expires"""
        if obj.status != 'active':
            return 0
        
        now = timezone.now()
        if obj.end_date <= now:  
            return 0
        
        remaining = obj.end_date - now
        return remaining.days

    def get_is_expired(self, obj):
        """Check if subscription has expired"""
        return obj.end_date <= timezone.now()

    def get_is_expiring_soon(self, obj):
        """Check if subscription expires within 7 days"""
        if obj.status != 'active':
            return False
        
        now = timezone.now()
        seven_days_from_now = now + timedelta(days=7)
        return obj.end_date <= seven_days_from_now

    def get_usage_percentage(self, obj):
        """Calculate what percentage of the subscription period has been used"""
        if obj.status != 'active':
            return 100
        
        now = timezone.now()
        total_duration = obj.end_date - obj.start_date
        used_duration = now - obj.start_date
        
        if total_duration.total_seconds() <= 0:
            return 100
        
        percentage = (used_duration.total_seconds() / total_duration.total_seconds()) * 100
        return min(100, max(0, round(percentage, 2)))

    def get_time_until_expiry(self, obj):
        """Get human-readable time until expiry"""
        if obj.status != 'active':
            return "Inactive"
        
        now = timezone.now()
        if obj.end_date <= now:
            return "Expired"
        
        remaining = obj.end_date - now
        days = remaining.days
        hours = remaining.seconds // 3600
        
        if days > 0:
            return f"{days} days, {hours} hours"
        elif hours > 0:
            return f"{hours} hours"
        else:
            minutes = (remaining.seconds % 3600) // 60
            return f"{minutes} minutes"

    