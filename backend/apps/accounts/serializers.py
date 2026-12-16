from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework.exceptions import AuthenticationFailed
from django.contrib.auth.password_validation import validate_password
from apps.core.validators import validate_phone, validate_email_strict, validate_name
from .models import User


class UserSerializer(serializers.ModelSerializer):
    role_display = serializers.CharField(source='get_role_display', read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name',
                  'role', 'role_display', 'phone', 'company_name', 'avatar']
        read_only_fields = ['id', 'role']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name',
                  'phone', 'company_name', 'password', 'password2']

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Ce nom d'utilisateur est déjà pris.")
        return value

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Cet email est déjà utilisé.")
        return validate_email_strict(value)

    def validate_phone(self, value):
        return validate_phone(value) if value else value

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password': "Les mots de passe ne correspondent pas."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone=validated_data.get('phone', ''),
            company_name=validated_data.get('company_name', ''),
            password=validated_data['password'],
            role='client',
        )
        return user


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Login avec verrouillage après 5 tentatives échouées."""

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['role'] = user.role
        token['full_name'] = user.get_full_name() or user.username
        return token

    def validate(self, attrs):
        username = attrs.get('username')
        password = attrs.get('password')

        # Vérifier si le compte est verrouillé AVANT de tester le mot de passe
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            raise AuthenticationFailed({
                'code': 'invalid_credentials',
                'detail': "Identifiants invalides."
            })

        if user.is_locked:
            raise AuthenticationFailed({
                'code': 'account_locked',
                'detail': "Page bloquée, veuillez contacter l'IT principal.",
                'locked_at': user.locked_at.isoformat() if user.locked_at else None,
            })

        # Test du mot de passe
        if not user.check_password(password):
            user.register_failed_login()
            remaining = 5 - user.failed_login_attempts
            if user.is_locked:
                raise AuthenticationFailed({
                    'code': 'account_locked',
                    'detail': "Page bloquée, veuillez contacter l'IT principal.",
                })
            raise AuthenticationFailed({
                'code': 'invalid_credentials',
                'detail': f"Identifiants invalides. Tentatives restantes : {remaining}.",
                'remaining_attempts': remaining,
            })

        # Connexion réussie → reset compteur + activité
        user.reset_failed_login()
        user.touch_activity()

        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user).data
        return data
