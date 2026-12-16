from django.db import models


class CompanyInfo(models.Model):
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
    icon = models.CharField(max_length=50, help_text='Classe Font Awesome (ex: fa-award)')
    value = models.CharField(max_length=50)
    label = models.CharField(max_length=200)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.value} — {self.label}"


class QsePillar(models.Model):
    icon = models.CharField(max_length=50)
    title = models.CharField(max_length=100)
    description = models.CharField(max_length=255)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return self.title


class HeroImage(models.Model):
    """Slide du carrousel Hero (page d'accueil) avec texte associé."""
    image = models.ImageField(upload_to='company/hero/', help_text="Image de fond (1920x1080 recommandé)")
    alt_text = models.CharField(max_length=200, blank=True, help_text="Texte alternatif (accessibilité)")

    badge = models.CharField(max_length=200, blank=True, help_text="Petit badge au-dessus du titre")
    title = models.CharField(max_length=200, blank=True, help_text="Début du titre")
    highlight = models.CharField(max_length=100, blank=True, help_text="Mot-clé en ambre")
    title_end = models.CharField(max_length=200, blank=True, help_text="Fin du titre")
    description = models.TextField(blank=True, help_text="Texte descriptif")

    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', '-created_at']
        verbose_name = 'Slide Hero (carrousel)'
        verbose_name_plural = 'Slides Hero (carrousel accueil)'

    def __str__(self):
        return self.title or self.alt_text or f"Slide #{self.pk}"
