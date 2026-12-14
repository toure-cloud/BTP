from django.contrib import admin
from .models import JobOffer, Application


@admin.register(JobOffer)
class JobOfferAdmin(admin.ModelAdmin):
    list_display = ('title', 'contract_type', 'location', 'is_active', 'order')
    list_filter = ('contract_type', 'is_active')
    list_editable = ('is_active', 'order')
    search_fields = ('title', 'location')


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'job_title', 'experience_years', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('full_name', 'email', 'phone')
    readonly_fields = ('created_at',)
