from rest_framework import serializers
from apps.core.validators import (
    validate_phone, validate_name, validate_email_strict,
    sanitize_text, validate_cv_file,
)
from .models import JobOffer, Application


class JobOfferSerializer(serializers.ModelSerializer):
    contract_display = serializers.CharField(source='get_contract_type_display', read_only=True)

    class Meta:
        model = JobOffer
        fields = ['id', 'title', 'contract_type', 'contract_display',
                  'location', 'description', 'is_active', 'order', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_title(self, value):
        return sanitize_text(value, max_length=200)

    def validate_location(self, value):
        return sanitize_text(value, max_length=150)

    def validate_description(self, value):
        return sanitize_text(value, max_length=5000)


class ApplicationSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    cv_url = serializers.SerializerMethodField()

    class Meta:
        model = Application
        fields = ['id', 'job', 'job_title', 'full_name', 'phone', 'email',
                  'experience_years', 'cv', 'cv_url', 'message',
                  'status', 'status_display', 'created_at']
        read_only_fields = ['id', 'created_at']
        extra_kwargs = {'cv': {'write_only': True, 'required': True}}

    def validate_full_name(self, value):
        return validate_name(value)

    def validate_phone(self, value):
        return validate_phone(value)

    def validate_email(self, value):
        if not value:
            return value
        return validate_email_strict(value)

    def validate_message(self, value):
        return sanitize_text(value, max_length=3000) if value else value

    def validate_experience_years(self, value):
        if value < 0:
            raise serializers.ValidationError("L'expérience ne peut pas être négative.")
        if value > 60:
            raise serializers.ValidationError("Valeur d'expérience invalide.")
        return value

    def validate_cv(self, value):
        return validate_cv_file(value)

    def get_cv_url(self, obj):
        request = self.context.get('request')
        if obj.cv and request:
            return request.build_absolute_uri(obj.cv.url)
        return None
