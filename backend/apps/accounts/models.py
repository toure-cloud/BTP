from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Utilisateur custom avec rôles."""

    ROLE_CHOICES = [
        ('admin', 'Administrateur'),
        ('editeur', 'Éditeur'),
    ]

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='editeur')
    phone = models.CharField(max_length=30, blank=True)
    avatar = models.ImageField(upload_to='accounts/avatars/', blank=True, null=True)

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"

    @property
    def is_admin_role(self):
        return self.role == 'admin' or self.is_superuser
