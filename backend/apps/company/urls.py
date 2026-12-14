from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import (
    company_info, KeyStatViewSet, QsePillarViewSet, HeroImageViewSet,
)

router = DefaultRouter()
router.register(r'stats', KeyStatViewSet, basename='key-stat')
router.register(r'qse', QsePillarViewSet, basename='qse-pillar')
router.register(r'hero', HeroImageViewSet, basename='hero-image')

urlpatterns = [
    path('info/', company_info, name='company-info'),
] + router.urls
