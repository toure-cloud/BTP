from rest_framework import serializers
from apps.core.validators import (
    validate_phone, validate_name, validate_email_strict,
    sanitize_text, validate_document_file,
)
from .models import QuoteRequest, QuoteMessage


class QuoteMessageSerializer(serializers.ModelSerializer):
    author_type_display = serializers.CharField(source='get_author_type_display', read_only=True)

    class Meta:
        model = QuoteMessage
        fields = ['id', 'quote', 'author_type', 'author_type_display', 'author_name',
                  'content', 'is_read_by_client', 'is_read_by_admin', 'created_at']
        read_only_fields = ['id', 'author_type', 'author_name', 'created_at']


class QuoteRequestSerializer(serializers.ModelSerializer):
    client_type_display = serializers.CharField(source='get_client_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    attachment_url = serializers.SerializerMethodField()
    display_name = serializers.CharField(read_only=True)
    messages = QuoteMessageSerializer(many=True, read_only=True)
    unread_messages_count = serializers.SerializerMethodField()

    class Meta:
        model = QuoteRequest
        fields = [
            'id', 'reference', 'client_type', 'client_type_display', 'display_name',
            'name', 'phone', 'email', 'location',
            'company_name', 'company_rccm', 'company_cc', 'company_contact_name',
            'institution_name', 'institution_ref', 'institution_responsible',
            'nature', 'budget', 'description', 'attachment', 'attachment_url',
            'status', 'status_display', 'admin_notes',
            'messages', 'unread_messages_count',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'reference', 'created_at', 'updated_at', 'status', 'admin_notes']
        extra_kwargs = {
            'attachment': {'write_only': True, 'required': False},
        }

    def validate_name(self, value):
        return validate_name(value)

    def validate_phone(self, value):
        return validate_phone(value)

    def validate_email(self, value):
        return validate_email_strict(value)

    def validate_location(self, value):
        return sanitize_text(value, max_length=200)

    def validate_description(self, value):
        return sanitize_text(value, max_length=5000)

    def validate_attachment(self, value):
        if value:
            return validate_document_file(value)
        return value

    def validate_company_name(self, value):
        return sanitize_text(value, max_length=200) if value else value

    def validate_company_rccm(self, value):
        if value:
            import re
            if not re.match(r'^[A-Z0-9\-\/\s]{4,50}$', value.upper()):
                raise serializers.ValidationError("Format RCCM invalide.")
            return value.strip().upper()
        return value

    def validate_company_cc(self, value):
        if value:
            import re
            if not re.match(r'^[0-9A-Z\s\-]{4,50}$', value.upper()):
                raise serializers.ValidationError("Format Compte Contribuable invalide.")
            return value.strip().upper()
        return value

    def validate_company_contact_name(self, value):
        return validate_name(value) if value else value

    def validate_institution_name(self, value):
        return sanitize_text(value, max_length=200) if value else value

    def validate_institution_ref(self, value):
        return sanitize_text(value, max_length=100) if value else value

    def validate_institution_responsible(self, value):
        return validate_name(value) if value else value

    def validate(self, attrs):
        client_type = attrs.get('client_type')
        errors = {}
        if client_type not in dict(QuoteRequest.CLIENT_TYPE_CHOICES):
            raise serializers.ValidationError({'client_type': "Type de client invalide."})
        nature = (attrs.get('nature') or '').strip()
        if len(nature) < 3:
            errors['nature'] = "La nature des travaux est trop courte."

        if client_type == 'entreprise':
            if not attrs.get('company_name'):
                errors['company_name'] = "La raison sociale est obligatoire."
            if not attrs.get('company_rccm'):
                errors['company_rccm'] = "Le N° RCCM est obligatoire."
            attrs['institution_name'] = ''
            attrs['institution_ref'] = ''
            attrs['institution_responsible'] = ''
        elif client_type == 'institutionnel':
            if not attrs.get('institution_name'):
                errors['institution_name'] = "Le nom de l'institution est obligatoire."
            attrs['company_name'] = ''
            attrs['company_rccm'] = ''
            attrs['company_cc'] = ''
            attrs['company_contact_name'] = ''
        else:
            attrs['company_name'] = ''
            attrs['company_rccm'] = ''
            attrs['company_cc'] = ''
            attrs['company_contact_name'] = ''
            attrs['institution_name'] = ''
            attrs['institution_ref'] = ''
            attrs['institution_responsible'] = ''

        if errors:
            raise serializers.ValidationError(errors)
        return attrs

    def get_attachment_url(self, obj):
        request = self.context.get('request')
        if obj.attachment and request:
            return request.build_absolute_uri(obj.attachment.url)
        return None

    def get_unread_messages_count(self, obj):
        """Nombre de messages non lus par le client (pour badge)."""
        return obj.messages.filter(author_type='admin', is_read_by_client=False).count()
