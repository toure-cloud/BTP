from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.html import format_html
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'first_name', 'last_name', 'role',
                    'is_staff', 'failed_login_attempts', 'is_locked', 'last_activity')
    list_filter = ('role', 'is_staff', 'is_superuser', 'is_locked')
    readonly_fields = ('last_activity', 'locked_at', 'failed_login_attempts')
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Informations BTP', {'fields': ('role', 'phone', 'avatar')}),
        ('Sécurité', {
            'fields': ('failed_login_attempts', 'is_locked', 'locked_at', 'last_activity'),
            'description': "Utilisez l'action « Déverrouiller » pour réinitialiser.",
        }),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Informations BTP', {'fields': ('role', 'phone')}),
    )
    actions = ['unlock_accounts']

    @admin.action(description="🔓 Déverrouiller les comptes sélectionnés")
    def unlock_accounts(self, request, queryset):
        count = 0
        for user in queryset:
            if user.is_locked or user.failed_login_attempts > 0:
                user.reset_failed_login()
                count += 1
        self.message_user(request, f"{count} compte(s) déverrouillé(s).")
