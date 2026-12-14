from django.db import models


class ProjectCategory(models.Model):
    """Catégorie de chantier (Bâtiment, Génie Civil, VRD)."""
    name = models.CharField(max_length=50, unique=True)
    slug = models.SlugField(unique=True)

    class Meta:
        ordering = ['name']
        verbose_name_plural = 'Catégories de projets'

    def __str__(self):
        return self.name


class Project(models.Model):
    """Réalisation / chantier."""
    STATUS_CHOICES = [
        ('livre', 'Livré'),
        ('en_cours', 'En cours'),
    ]

    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    category = models.ForeignKey(ProjectCategory, on_delete=models.PROTECT, related_name='projects')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='en_cours')
    location = models.CharField(max_length=150)
    client = models.CharField(max_length=150)
    size = models.CharField(max_length=100, help_text='Dimension/Volume (ex: 6800 m²)')
    year = models.CharField(max_length=50, help_text='Année / Durée (ex: 2025 (18 mois))')
    description = models.TextField()
    cover_image = models.ImageField(upload_to='projects/covers/')
    is_published = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', '-created_at']

    def __str__(self):
        return self.title


class ProjectImage(models.Model):
    """Galerie d'images d'un projet."""
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='gallery')
    image = models.ImageField(upload_to='projects/galleries/')
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.project.title} — image {self.pk}"