from django.db import models
from django.core.validators import MinLengthValidator


class QuoteRequest(models.Model):
    """Demande de devis / étude technique."""

    CLIENT_TYPE_CHOICES = [
        ('particulier', 'Particulier'),
        ('entreprise', 'Entreprise / Promoteur'),
        ('institutionnel', 'Institutionnel / Public'),
    ]

    STATUS_CHOICES = [
        ('nouveau', 'Nouveau'),
        ('en_cours', 'En cours'),
        ('traite', 'Traité'),
        ('refuse', 'Refusé'),
    ]

    # Référence lisible
    reference = models.CharField(max_length=50, unique=True, editable=False)

    # Profil du client
    client_type = models.CharField(max_length=30, choices=CLIENT_TYPE_CHOICES, default='particulier')

    # Champs communs
    name = models.CharField(max_length=200, help_text="Nom complet (particulier) ou nom du contact")
    phone = models.CharField(max_length=30)
    email = models.EmailField()
    location = models.CharField(max_length=200)

    # ─── Champs spécifiques ENTREPRISE ───
    company_name = models.CharField(max_length=200, blank=True, help_text="Raison sociale")
    company_rccm = models.CharField(max_length=50, blank=True, help_text="N° RCCM")
    company_cc = models.CharField(max_length=50, blank=True, help_text="N° Compte Contribuable")
    company_contact_name = models.CharField(max_length=200, blank=True, help_text="Nom du contact dans l'entreprise")

    # ─── Champs spécifiques INSTITUTIONNEL ───
    institution_name = models.CharField(max_length=200, blank=True, help_text="Nom de l'institution publique")
    institution_ref = models.CharField(max_length=100, blank=True, help_text="Référence de l'appel d'offres")
    institution_responsible = models.CharField(max_length=200, blank=True, help_text="Nom du responsable")

    # Détails projet
    nature = models.CharField(max_length=200)
    budget = models.CharField(max_length=100, blank=True)
    description = models.TextField()
    attachment = models.FileField(upload_to='quotes/attachments/', blank=True, null=True)

    # Suivi
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='nouveau')
    admin_notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Demande de devis'
        verbose_name_plural = 'Demandes de devis'

    def save(self, *args, **kwargs):
        if not self.reference:
            last = QuoteRequest.objects.order_by('-id').first()
            num = (last.id + 1) if last else 1
            year = self.created_at.year if self.created_at else 2026
            self.reference = f"BTP-{year}-{num:04d}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.reference} — {self.name}"

    # ─── Helper pour l'admin Django ───
    @property
    def display_name(self):
        if self.client_type == 'entreprise' and self.company_name:
            return f"{self.company_name} ({self.name})"
        if self.client_type == 'institutionnel' and self.institution_name:
            return f"{self.institution_name} ({self.name})"
        return self.name
