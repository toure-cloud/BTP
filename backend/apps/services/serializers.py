from rest_framework import serializers
from apps.core.validators import sanitize_text
from .models import Service


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ['id', 'pole_number', 'icon', 'title', 'description',
                  'methodology', 'cta_label', 'order', 'is_active']

    def validate_title(self, value):
        return sanitize_text(value, max_length=200)

    def validate_description(self, value):
        return sanitize_text(value, max_length=3000)

    def validate_methodology(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("La méthodologie doit être une liste.")
        if len(value) > 20:
            raise serializers.ValidationError("Maximum 20 points de méthodologie.")
        cleaned = []
        for item in value:
            if not isinstance(item, str):
                raise serializers.ValidationError("Chaque point doit être une chaîne.")
            cleaned.append(sanitize_text(item, max_length=300))
        return cleaned

    def validate_pole_number(self, value):
        if not value.isdigit() or len(value) > 3:
            raise serializers.ValidationError("Le numéro de pôle doit être de 1 à 3 chiffres.")
        return value
