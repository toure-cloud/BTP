from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Project, ProjectCategory, ProjectImage
from .serializers import (
    ProjectListSerializer,
    ProjectDetailSerializer,
    ProjectCategorySerializer,
    ProjectImageSerializer,
)


class ProjectCategoryViewSet(viewsets.ModelViewSet):
    queryset = ProjectCategory.objects.all()
    serializer_class = ProjectCategorySerializer
    pagination_class = None

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]


class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.select_related('category').prefetch_related('gallery')
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['category__slug', 'status']
    lookup_field = 'slug'
    pagination_class = None

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        qs = Project.objects.select_related('category').prefetch_related('gallery')
        if self.action in ['list', 'retrieve']:
            qs = qs.filter(is_published=True)
        return qs

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ProjectDetailSerializer
        return ProjectListSerializer

    @action(detail=True, methods=['post'], url_path='add_image')
    def add_image(self, request, slug=None):
        project = self.get_object()
        file = request.FILES.get('image')
        if not file:
            return Response({'detail': 'Aucune image fournie.'}, status=status.HTTP_400_BAD_REQUEST)
        img = ProjectImage.objects.create(
            project=project,
            image=file,
            order=project.gallery.count() + 1,
        )
        return Response(ProjectImageSerializer(img, context={'request': request}).data)

    @action(detail=True, methods=['delete'], url_path='images/(?P<image_id>[^/.]+)')
    def delete_image(self, request, slug=None, image_id=None):
        project = self.get_object()
        try:
            img = project.gallery.get(pk=image_id)
            img.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except ProjectImage.DoesNotExist:
            return Response({'detail': 'Image introuvable.'}, status=status.HTTP_404_NOT_FOUND)
