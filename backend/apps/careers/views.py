from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import JobOffer, Application
from .serializers import JobOfferSerializer, ApplicationSerializer


class JobOfferViewSet(viewsets.ModelViewSet):
    queryset = JobOffer.objects.all()
    serializer_class = JobOfferSerializer
    pagination_class = None

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        qs = JobOffer.objects.all()
        if self.action in ['list', 'retrieve']:
            qs = qs.filter(is_active=True)
        return qs


class ApplicationViewSet(viewsets.ModelViewSet):
    """
    POST (public) : soumettre une candidature.
    GET/PUT/PATCH/DELETE (authentifié) : gérer les candidatures.
    """
    queryset = Application.objects.select_related('job')
    serializer_class = ApplicationSerializer
    pagination_class = None

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def create(self, request, *args, **kwargs):
        # Accepte multipart pour CV
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['patch'], url_path='set_status')
    def set_status(self, request, pk=None):
        app_obj = self.get_object()
        new_status = request.data.get('status')
        if new_status not in dict(Application.STATUS_CHOICES):
            return Response({'detail': 'Statut invalide.'}, status=status.HTTP_400_BAD_REQUEST)
        app_obj.status = new_status
        app_obj.save()
        return Response(ApplicationSerializer(app_obj, context={'request': request}).data)
