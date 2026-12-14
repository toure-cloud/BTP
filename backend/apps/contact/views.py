from rest_framework import viewsets, permissions
from .models import ContactMessage
from .serializers import ContactMessageSerializer


class ContactMessageViewSet(viewsets.ModelViewSet):
    """POST public, lecture/gestion authentifiée."""
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    pagination_class = None

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]
