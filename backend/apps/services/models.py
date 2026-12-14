from django.db import models


class Service(models.Model):
    """Pôle d'expertise / métier."""
    pole_number = models.CharField(max_length=10, default='01')
    icon = models.CharField(max_length=50, help_text='Classe Font Awesome')
    title = models.CharField(max_length=200)
    description = models.TextField()
    methodology = models.JSONField(default=list, help_text='Liste de points (ex: ["Études...", "Gros œuvre..."])')
    cta_label = models.CharField(max_length=100, default='Chiffrer un projet')
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"Pôle {self.pole_number} — {self.title}"