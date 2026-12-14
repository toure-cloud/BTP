from rest_framework.routers import DefaultRouter
from .views import JobOfferViewSet, ApplicationViewSet

router = DefaultRouter()
router.register(r'applications', ApplicationViewSet, basename='application')
router.register(r'', JobOfferViewSet, basename='job')

urlpatterns = router.urls
