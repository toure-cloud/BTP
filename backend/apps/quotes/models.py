from django.db import models
from django.conf import settings


class QuoteRequest(models.Model):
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

    # Lien vers le compte client (nullable pour les demandes antérieures)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='quote_requests'
    )

    reference = models.CharField(max_length=50, unique=True, editable=False)
    client_type = models.CharField(max_length=30, choices=CLIENT_TYPE_CHOICES, default='particulier')
    name = models.CharField(max_length=200)
    phone = models.CharField(max_length=30)
    email = models.EmailField()
    location = models.CharField(max_length=200)

    company_name = models.CharField(max_length=200, blank=True)
    company_rccm = models.CharField(max_length=50, blank=True)
    company_cc = models.CharField(max_length=50, blank=True)
    company_contact_name = models.CharField(max_length=200, blank=True)

    institution_name = models.CharField(max_length=200, blank=True)
    institution_ref = models.CharField(max_length=100, blank=True)
    institution_responsible = models.CharField(max_length=200, blank=True)

    nature = models.CharField(max_length=200)
    budget = models.CharField(max_length=100, blank=True)
    description = models.TextField()
    attachment = models.FileField(upload_to='quotes/attachments/', blank=True, null=True)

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

    @property
    def display_name(self):
        if self.client_type == 'entreprise' and self.company_name:
            return f"{self.company_name} ({self.name})"
        if self.client_type == 'institutionnel' and self.institution_name:
            return f"{self.institution_name} ({self.name})"
        return self.name


class QuoteMessage(models.Model):
    """Message échangé entre le client et l'admin, lié à un devis."""
    AUTHOR_CHOICES = [
        ('client', 'Client'),
        ('admin', 'Administrateur'),
    ]

    quote = models.ForeignKey(QuoteRequest, on_delete=models.CASCADE, related_name='messages')
    author_type = models.CharField(max_length=10, choices=AUTHOR_CHOICES)
    author_name = models.CharField(max_length=200, blank=True)
    content = models.TextField()
    is_read_by_client = models.BooleanField(default=False)
    is_read_by_admin = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']
        verbose_name = 'Message de devis'
        verbose_name_plural = 'Messages de devis'

    def __str__(self):
        return f"{self.quote.reference} — {self.author_type} ({self.created_at})"
