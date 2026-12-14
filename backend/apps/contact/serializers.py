from rest_framework import serializers
from apps.core.validators import (
    validate_phone, validate_name, validate_email_strict, sanitize_text,
)
from .models import ContactMessage


class ContactMessageSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = ContactMessage
        fields = ['id', 'name', 'email', 'phone', 'subject', 'message',
                  'status', 'status_display', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_name(self, value):
        return validate_name(value)

    def validate_email(self, value):
        return validate_email_strict(value)

    def validate_phone(self, value):
        if not value:
            return value
        return validate_phone(value)

    def validate_subject(self, value):
        return sanitize_text(value, max_length=200)

    def validate_message(self, value):
        return sanitize_text(value, max_length=5000)
