from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SubscriptionPlanViewSet, SubscribeAPIView  # <-- use APIView instead

router = DefaultRouter()
router.register(r'plans', SubscriptionPlanViewSet)  # still a ViewSet

urlpatterns = [
    path('sub/', SubscribeAPIView.as_view(), name='subscribe'),  # APIView endpoint
    path('', include(router.urls)),  # keep other routes from router
]