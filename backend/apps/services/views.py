from rest_framework import viewsets, permissions
from .models import Service
from .serializers import ServiceSerializer


class ServiceViewSet(viewsets.ModelViewSet):
    """
    CRUD complet :
    - GET (public) : liste et détail
    - POST/PUT/DELETE (authentifié) : création, édition, suppression
    """
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer
    pagination_class = None

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        qs = Service.objects.all()
        if self.action in ['list', 'retrieve']:
            qs = qs.filter(is_active=True)
        return qs
