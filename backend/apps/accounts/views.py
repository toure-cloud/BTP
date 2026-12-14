from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from .models import User
from .serializers import UserSerializer, CustomTokenObtainPairSerializer


class LoginView(TokenObtainPairView):
    """Login JWT qui renvoie aussi les infos utilisateur."""
    serializer_class = CustomTokenObtainPairSerializer


class MeView(APIView):
    """Retourne l'utilisateur connecté."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class UsersListView(APIView):
    """Liste des utilisateurs (admin seulement)."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.is_admin_role:
            return Response({'detail': 'Non autorisé'}, status=status.HTTP_403_FORBIDDEN)
        users = User.objects.all().order_by('-date_joined')
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)