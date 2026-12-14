from django.db import models


class JobOffer(models.Model):
    """Offre d'emploi."""

    CONTRACT_CHOICES = [
        ('CDI', 'CDI'),
        ('CDD', 'CDD'),
        ('Stage', 'Stage'),
        ('Freelance', 'Freelance'),
    ]

    title = models.CharField(max_length=200)
    contract_type = models.CharField(max_length=30, choices=CONTRACT_CHOICES, default='CDI')
    location = models.CharField(max_length=150)
    description = models.TextField()
    is_active = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', '-created_at']
        verbose_name = "Offre d'emploi"
        verbose_name_plural = "Offres d'emploi"

    def __str__(self):
        return f"{self.title} — {self.contract_type}"


class Application(models.Model):
    """Candidature à une offre."""

    STATUS_CHOICES = [
        ('nouveau', 'Nouveau'),
        ('vu', 'Vu'),
        ('entretien', 'Entretien programmé'),
        ('retenu', 'Retenu'),
        ('refuse', 'Refusé'),
    ]

    job = models.ForeignKey(JobOffer, on_delete=models.SET_NULL, null=True, blank=True, related_name='applications')
    job_title = models.CharField(max_length=200, help_text="Titre au moment de la candidature")

    full_name = models.CharField(max_length=200)
    phone = models.CharField(max_length=30)
    email = models.EmailField(blank=True)
    experience_years = models.PositiveIntegerField(default=0)
    cv = models.FileField(upload_to='careers/cvs/')
    message = models.TextField(blank=True)

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='nouveau')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Candidature'
        verbose_name_plural = 'Candidatures'

    def __str__(self):
        return f"{self.full_name} — {self.job_title}"
