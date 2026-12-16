from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone
from datetime import timedelta


class User(AbstractUser):
    """Utilisateur custom avec rôles et sécurité renforcée."""

    ROLE_CHOICES = [
        ('admin', 'Administrateur'),
        ('editeur', 'Éditeur'),
        ('client', 'Client'),
    ]

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='editeur')
    phone = models.CharField(max_length=30, blank=True)
    avatar = models.ImageField(upload_to='accounts/avatars/', blank=True, null=True)
    company_name = models.CharField(max_length=200, blank=True)

    # ─── Sécurité : tentatives de connexion ───
    failed_login_attempts = models.PositiveIntegerField(default=0)
    is_locked = models.BooleanField(default=False)
    locked_at = models.DateTimeField(null=True, blank=True)

    # ─── Suivi d'activité ───
    last_activity = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"

    @property
    def is_admin_role(self):
        return self.role == 'admin' or self.is_superuser

    @property
    def is_client(self):
        return self.role == 'client'

    def register_failed_login(self):
        """Incrémente le compteur ; verrouille à 5."""
        self.failed_login_attempts += 1
        if self.failed_login_attempts >= 5:
            self.is_locked = True
            self.locked_at = timezone.now()
        self.save(update_fields=['failed_login_attempts', 'is_locked', 'locked_at'])

    def reset_failed_login(self):
        """Réinitialise après une connexion réussie."""
        if self.failed_login_attempts or self.is_locked:
            self.failed_login_attempts = 0
            self.is_locked = False
            self.locked_at = None
            self.save(update_fields=['failed_login_attempts', 'is_locked', 'locked_at'])

    def touch_activity(self):
        """Met à jour last_activity sans déclencher de save complet."""
        self.last_activity = timezone.now()
        self.save(update_fields=['last_activity'])

    @property
    def is_session_expired(self, minutes=30):
        if not self.last_activity:
            return False
        return timezone.now() - self.last_activity > timedelta(minutes=minutes)
