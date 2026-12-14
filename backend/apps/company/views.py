from rest_framework import viewsets, permissions
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import CompanyInfo, KeyStat, QsePillar, HeroImage
from .serializers import (
    CompanyInfoSerializer,
    KeyStatSerializer,
    QsePillarSerializer,
    HeroImageSerializer,
)


@api_view(['GET', 'PUT', 'PATCH'])
def company_info(request):
    """GET public, PUT/PATCH authentifié."""
    info = CompanyInfo.objects.first()
    if not info:
        return Response({'detail': 'Aucune info entreprise configurée.'}, status=404)

    if request.method in ['PUT', 'PATCH']:
        if not request.user.is_authenticated:
            return Response({'detail': 'Authentification requise.'}, status=401)
        serializer = CompanyInfoSerializer(
            info, data=request.data,
            partial=(request.method == 'PATCH'),
            context={'request': request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    return Response(CompanyInfoSerializer(info, context={'request': request}).data)


class KeyStatViewSet(viewsets.ModelViewSet):
    queryset = KeyStat.objects.all()
    serializer_class = KeyStatSerializer
    pagination_class = None

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]


class QsePillarViewSet(viewsets.ModelViewSet):
    queryset = QsePillar.objects.all()
    serializer_class = QsePillarSerializer
    pagination_class = None

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]


class HeroImageViewSet(viewsets.ModelViewSet):
    """
    GET public → liste des images actives.
    POST/PUT/DELETE authentifié → gestion.
    Accepte multipart/form-data pour l'upload d'images.
    """
    queryset = HeroImage.objects.all()
    serializer_class = HeroImageSerializer
    pagination_class = None
    # ⚠️ NE PAS mettre parser_classes = [] : laisser DRF choisir
    # (JSONParser, MultiPartParser, FormParser par défaut)

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        qs = HeroImage.objects.all()
        if self.action in ['list', 'retrieve']:
            qs = qs.filter(is_active=True)
        return qs
