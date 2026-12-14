from django.contrib import admin
from .models import Service


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ('pole_number', 'title', 'is_active', 'order')
    list_editable = ('is_active', 'order')
    search_fields = ('title',)