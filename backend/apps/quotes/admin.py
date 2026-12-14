from django.contrib import admin
from .models import QuoteRequest


@admin.register(QuoteRequest)
class QuoteRequestAdmin(admin.ModelAdmin):
    list_display = ('reference', 'display_name', 'client_type', 'nature', 'status', 'created_at')
    list_filter = ('status', 'client_type', 'created_at')
    search_fields = ('reference', 'name', 'email', 'phone',
                     'company_name', 'institution_name')
    readonly_fields = ('reference', 'created_at', 'updated_at')
    fieldsets = (
        ('Référence & suivi', {
            'fields': ('reference', 'status', 'admin_notes')
        }),
        ('Profil', {
            'fields': ('client_type',)
        }),
        ('Contact principal', {
            'fields': ('name', 'phone', 'email', 'location')
        }),
        ('Informations ENTREPRISE', {
            'fields': ('company_name', 'company_rccm', 'company_cc', 'company_contact_name'),
            'classes': ('collapse',),
        }),
        ('Informations INSTITUTIONNEL', {
            'fields': ('institution_name', 'institution_ref', 'institution_responsible'),
            'classes': ('collapse',),
        }),
        ('Détails du projet', {
            'fields': ('nature', 'budget', 'description', 'attachment')
        }),
        ('Dates', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )
