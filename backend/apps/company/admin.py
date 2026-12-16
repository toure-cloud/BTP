from django.contrib import admin
from .models import CompanyInfo, KeyStat, QsePillar, HeroImage


@admin.register(CompanyInfo)
class CompanyInfoAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return not CompanyInfo.objects.exists()


@admin.register(KeyStat)
class KeyStatAdmin(admin.ModelAdmin):
    list_display = ('value', 'label', 'order')
    list_editable = ('order',)


@admin.register(QsePillar)
class QsePillarAdmin(admin.ModelAdmin):
    list_display = ('title', 'order')
    list_editable = ('order',)


@admin.register(HeroImage)
class HeroImageAdmin(admin.ModelAdmin):
    list_display = ('title', 'highlight', 'order', 'is_active', 'created_at')
    list_editable = ('order', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('title', 'badge', 'description')
    fieldsets = (
        ('Image', {
            'fields': ('image', 'alt_text'),
        }),
        ('Contenu texte de la slide', {
            'fields': ('badge', 'title', 'highlight', 'title_end', 'description'),
            'description': "Le titre sera affiché en 3 morceaux : "
                           "« title » + « highlight » (en ambre) + « title_end ». "
                           "Laissez vide pour utiliser les textes par défaut.",
        }),
        ('Affichage', {
            'fields': ('order', 'is_active'),
        }),
    )
