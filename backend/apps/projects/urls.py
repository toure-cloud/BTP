from rest_framework.routers import DefaultRouter
from .views import ProjectViewSet, ProjectCategoryViewSet

router = DefaultRouter()
router.register(r'categories', ProjectCategoryViewSet, basename='project-category')
router.register(r'', ProjectViewSet, basename='project')

urlpatterns = router.urls
