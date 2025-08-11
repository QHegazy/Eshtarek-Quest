from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    SubscriptionPlanViewSet, 
    SubscribeAPIView, 
    SubscriptionAnalyticsAPIView,
    SubscriptionStatusAPIView
)

router = DefaultRouter()
router.register(r'plans', SubscriptionPlanViewSet)

urlpatterns = [
    path('subscribe/', SubscribeAPIView.as_view(), name='subscribe'),
    path('analytics/', SubscriptionAnalyticsAPIView.as_view(), name='subscription-analytics'),
    path('status/', SubscriptionStatusAPIView.as_view(), name='subscription-status'),
    path('', include(router.urls)),
]