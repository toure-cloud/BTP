from rest_framework import status, generics
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils import timezone
from datetime import timedelta
from .models import User
from .serializers import UserSerializer, RegisterSerializer, CustomTokenObtainPairSerializer


INACTIVITY_MINUTES = 30


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_201_CREATED)


class LoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Vérifie l'inactivité
        user = request.user
        if user.last_activity:
            delta = timezone.now() - user.last_activity
            if delta > timedelta(minutes=INACTIVITY_MINUTES):
                return Response(
                    {
                        'code': 'session_expired',
                        'detail': "Session expirée après 30 minutes d'inactivité.",
                    },
                    status=status.HTTP_401_UNAUTHORIZED,
                )
        user.touch_activity()
        return Response(UserSerializer(user).data)


class ActivityPingView(APIView):
    """Endpoint appelé périodiquement par le frontend pour signaler l'activité."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        request.user.touch_activity()
        return Response({'detail': 'Activité enregistrée.'})


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh = request.data.get('refresh')
            if refresh:
                token = RefreshToken(refresh)
                token.blacklist()
        except Exception:
            pass
        return Response({'detail': 'Déconnecté.'})


class UsersListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.is_admin_role:
            return Response({'detail': 'Non autorisé'}, status=403)
        users = User.objects.all().order_by('-date_joined')
        return Response(UserSerializer(users, many=True).data)


class UnlockUserView(APIView):
    """Admin peut déverrouiller un compte."""
    permission_classes = [IsAuthenticated]

    def post(self, request, user_id):
        if not request.user.is_admin_role:
            return Response({'detail': 'Non autorisé'}, status=403)
        try:
            user = User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return Response({'detail': 'Utilisateur introuvable.'}, status=404)
        user.reset_failed_login()
        return Response({'detail': f'Compte {user.username} déverrouillé.'})
