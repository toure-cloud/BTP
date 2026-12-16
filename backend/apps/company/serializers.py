from rest_framework import serializers
from apps.core.validators import (
    sanitize_text, validate_image_file, validate_phone, validate_email_strict,
)
from .models import CompanyInfo, KeyStat, QsePillar, HeroImage


class CompanyInfoSerializer(serializers.ModelSerializer):
    logo_url = serializers.SerializerMethodField()

    class Meta:
        model = CompanyInfo
        fields = ['id', 'name', 'slogan', 'description', 'logo', 'logo_url',
                  'address', 'phone', 'email', 'whatsapp', 'hours',
                  'facebook', 'linkedin', 'instagram']

    def validate_name(self, value):
        return sanitize_text(value, max_length=200)

    def validate_phone(self, value):
        return validate_phone(value) if value else value

    def validate_whatsapp(self, value):
        return validate_phone(value) if value else value

    def validate_email(self, value):
        return validate_email_strict(value) if value else value

    def validate_logo(self, value):
        if value:
            return validate_image_file(value)
        return value

    def get_logo_url(self, obj):
        request = self.context.get('request')
        if obj.logo and request:
            return request.build_absolute_uri(obj.logo.url)
        return None


class KeyStatSerializer(serializers.ModelSerializer):
    class Meta:
        model = KeyStat
        fields = ['id', 'icon', 'value', 'label', 'order']

    def validate_value(self, value):
        return sanitize_text(value, max_length=50)

    def validate_label(self, value):
        return sanitize_text(value, max_length=200)


class QsePillarSerializer(serializers.ModelSerializer):
    class Meta:
        model = QsePillar
        fields = ['id', 'icon', 'title', 'description', 'order']

    def validate_title(self, value):
        return sanitize_text(value, max_length=100)

    def validate_description(self, value):
        return sanitize_text(value, max_length=255)


class HeroImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = HeroImage
        fields = [
            'id', 'image', 'image_url', 'alt_text',
            'badge', 'title', 'highlight', 'title_end', 'description',
            'order', 'is_active', 'created_at',
        ]
        extra_kwargs = {'image': {'write_only': True, 'required': True}}

    def validate_image(self, value):
        return validate_image_file(value)

    def validate_alt_text(self, value):
        return sanitize_text(value, max_length=200) if value else value

    def validate_badge(self, value):
        return sanitize_text(value, max_length=200) if value else value

    def validate_title(self, value):
        return sanitize_text(value, max_length=200) if value else value

    def validate_highlight(self, value):
        return sanitize_text(value, max_length=100) if value else value

    def validate_title_end(self, value):
        return sanitize_text(value, max_length=200) if value else value

    def validate_description(self, value):
        return sanitize_text(value, max_length=2000) if value else value

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return None
