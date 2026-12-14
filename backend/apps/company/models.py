from django.db import models


class CompanyInfo(models.Model):
    """Informations de l'entreprise (singleton)."""
    name = models.CharField(max_length=200, default='IVOIRE CONSTRUCT BTP')
    slogan = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)
    logo = models.ImageField(upload_to='company/', blank=True, null=True)
    address = models.CharField(max_length=255, blank=True)
    phone = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    whatsapp = models.CharField(max_length=30, blank=True)
    hours = models.CharField(max_length=100, blank=True)
    facebook = models.URLField(blank=True)
    linkedin = models.URLField(blank=True)
    instagram = models.URLField(blank=True)

    class Meta:
        verbose_name = 'Informations entreprise'
        verbose_name_plural = 'Informations entreprise'

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class KeyStat(models.Model):
    """Chiffre clé affiché sur le site."""
    icon = models.CharField(max_length=50, help_text='Classe Font Awesome (ex: fa-award)')
    value = models.CharField(max_length=50)
    label = models.CharField(max_length=200)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.value} — {self.label}"


class QsePillar(models.Model):
    """Pilier QSE."""
    icon = models.CharField(max_length=50)
    title = models.CharField(max_length=100)
    description = models.CharField(max_length=255)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return self.title

class HeroImage(models.Model):
    """Image du carrousel Hero (page d'accueil)."""
    image = models.ImageField(upload_to='company/hero/')
    alt_text = models.CharField(max_length=200, blank=True, help_text="Description pour l'accessibilité")
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', '-created_at']
        verbose_name = 'Image Hero'
        verbose_name_plural = 'Images Hero (carrousel accueil)'

    def __str__(self):
        return self.alt_text or f"Hero #{self.pk}"
