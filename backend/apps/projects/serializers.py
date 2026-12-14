from rest_framework import serializers
from apps.core.validators import sanitize_text, validate_image_file
from .models import Project, ProjectCategory, ProjectImage


class ProjectImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = ProjectImage
        fields = ['id', 'image', 'image_url', 'order']
        extra_kwargs = {'image': {'write_only': True}}

    def validate_image(self, value):
        return validate_image_file(value)

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return None


class ProjectCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectCategory
        fields = ['id', 'name', 'slug']


class ProjectListSerializer(serializers.ModelSerializer):
    category = serializers.CharField(source='category.name', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    cover_image_url = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = ['id', 'title', 'slug', 'category', 'category_slug',
                  'status', 'status_display', 'location', 'client',
                  'size', 'year', 'description', 'cover_image_url']

    # Validations (uniquement si le champ est envoyé, ce qui est le cas en POST)
    def validate_title(self, value):
        return sanitize_text(value, max_length=200)

    def validate_location(self, value):
        return sanitize_text(value, max_length=150)

    def validate_client(self, value):
        return sanitize_text(value, max_length=150)

    def validate_size(self, value):
        return sanitize_text(value, max_length=100)

    def validate_year(self, value):
        return sanitize_text(value, max_length=50)

    def validate_description(self, value):
        return sanitize_text(value, max_length=5000)

    def validate_cover_image(self, value):
        if value:
            return validate_image_file(value)
        return value

    def get_cover_image_url(self, obj):
        request = self.context.get('request')
        if obj.cover_image and request:
            return request.build_absolute_uri(obj.cover_image.url)
        return None


class ProjectDetailSerializer(ProjectListSerializer):
    gallery = ProjectImageSerializer(many=True, read_only=True)

    class Meta(ProjectListSerializer.Meta):
        fields = ProjectListSerializer.Meta.fields + ['gallery']
