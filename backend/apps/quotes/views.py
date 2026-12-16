from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied
from apps.core.validators import sanitize_text
from .models import QuoteRequest, QuoteMessage
from .serializers import QuoteRequestSerializer, QuoteMessageSerializer


class QuoteRequestViewSet(viewsets.ModelViewSet):
    """
    - create (POST) : réservé aux utilisateurs connectés
    - list/retrieve : client → ses devis uniquement, admin → tous
    - messages : endpoints pour échanger
    """
    queryset = QuoteRequest.objects.all()
    serializer_class = QuoteRequestSerializer
    pagination_class = None

    def get_permissions(self):
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        qs = QuoteRequest.objects.select_related('user').prefetch_related('messages')
        user = self.request.user
        if user.is_admin_role:
            return qs
        return qs.filter(user=user)

    def perform_create(self, serializer):
        user = self.request.user
        data = serializer.validated_data
        if not data.get('name'):
            data['name'] = user.get_full_name() or user.username
        if not data.get('email'):
            data['email'] = user.email
        if not data.get('phone'):
            data['phone'] = user.phone
        serializer.save(user=user)

    @action(detail=True, methods=['post'], url_path='send_message')
    def send_message(self, request, pk=None):
        """POST /api/quotes/{id}/send_message/ — envoyer un message."""
        quote = self.get_object()
        content = request.data.get('content', '').strip()
        if len(content) < 2:
            return Response({'content': ["Message trop court."]}, status=400)
        try:
            content = sanitize_text(content, max_length=3000)
        except Exception as e:
            return Response({'content': [str(e)]}, status=400)

        author_type = 'admin' if request.user.is_admin_role else 'client'
        author_name = request.user.get_full_name() or request.user.username

        msg = QuoteMessage.objects.create(
            quote=quote,
            author_type=author_type,
            author_name=author_name,
            content=content,
            is_read_by_client=(author_type == 'client'),
            is_read_by_admin=(author_type == 'admin'),
        )
        return Response(QuoteMessageSerializer(msg).data, status=201)

    @action(detail=True, methods=['patch'], url_path='edit_message/(?P<message_id>[^/.]+)')
    def edit_message(self, request, pk=None, message_id=None):
        """PATCH /api/quotes/{id}/edit_message/{message_id}/ — modifier son propre message."""
        quote = self.get_object()
        try:
            msg = quote.messages.get(pk=message_id)
        except QuoteMessage.DoesNotExist:
            return Response({'detail': 'Message introuvable.'}, status=404)

        # Permission : l'auteur peut modifier son message ; l'admin peut tout modifier
        expected_type = 'admin' if request.user.is_admin_role else 'client'
        if msg.author_type != expected_type:
            raise PermissionDenied("Vous ne pouvez modifier que vos propres messages.")

        content = request.data.get('content', '').strip()
        if len(content) < 2:
            return Response({'content': ["Message trop court."]}, status=400)
        try:
            content = sanitize_text(content, max_length=3000)
        except Exception as e:
            return Response({'content': [str(e)]}, status=400)

        msg.content = content
        msg.save(update_fields=['content'])
        return Response(QuoteMessageSerializer(msg).data)

    @action(detail=True, methods=['delete'], url_path='delete_message/(?P<message_id>[^/.]+)')
    def delete_message(self, request, pk=None, message_id=None):
        """DELETE /api/quotes/{id}/delete_message/{message_id}/ — supprimer son propre message."""
        quote = self.get_object()
        try:
            msg = quote.messages.get(pk=message_id)
        except QuoteMessage.DoesNotExist:
            return Response({'detail': 'Message introuvable.'}, status=404)

        expected_type = 'admin' if request.user.is_admin_role else 'client'
        if msg.author_type != expected_type:
            raise PermissionDenied("Vous ne pouvez supprimer que vos propres messages.")

        msg.delete()
        return Response(status=204)

    @action(detail=True, methods=['post'], url_path='mark_read')
    def mark_read(self, request, pk=None):
        """Marque tous les messages comme lus (côté courant)."""
        quote = self.get_object()
        user = request.user
        if user.is_admin_role:
            quote.messages.filter(author_type='client', is_read_by_admin=False).update(is_read_by_admin=True)
        else:
            quote.messages.filter(author_type='admin', is_read_by_client=False).update(is_read_by_client=True)
        return Response({'detail': 'Marqué comme lu.'})

    @action(detail=True, methods=['patch'], url_path='set_status')
    def set_status(self, request, pk=None):
        """Admin uniquement : changer le statut."""
        if not request.user.is_admin_role:
            raise PermissionDenied("Réservé à l'administrateur.")
        quote = self.get_object()
        new_status = request.data.get('status')
        if new_status not in dict(QuoteRequest.STATUS_CHOICES):
            return Response({'detail': 'Statut invalide.'}, status=400)
        quote.status = new_status
        quote.save()
        return Response(QuoteRequestSerializer(quote, context={'request': request}).data)
