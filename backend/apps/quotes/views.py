from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import QuoteRequest
from .serializers import QuoteRequestSerializer


class QuoteRequestViewSet(viewsets.ModelViewSet):
    """
    POST (public) : soumettre une demande.
    GET/PUT/PATCH/DELETE (authentifié) : gérer les demandes.
    """
    queryset = QuoteRequest.objects.all()
    serializer_class = QuoteRequestSerializer
    pagination_class = None

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        qs = QuoteRequest.objects.all()
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs

    @action(detail=True, methods=['patch'], url_path='set_status')
    def set_status(self, request, pk=None):
        quote = self.get_object()
        new_status = request.data.get('status')
        if new_status not in dict(QuoteRequest.STATUS_CHOICES):
            return Response({'detail': 'Statut invalide.'}, status=status.HTTP_400_BAD_REQUEST)
        quote.status = new_status
        quote.save()
        return Response(QuoteRequestSerializer(quote, context={'request': request}).data)
