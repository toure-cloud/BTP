from django.contrib import admin
from .models import Project, ProjectCategory, ProjectImage


class ProjectImageInline(admin.TabularInline):
    model = ProjectImage
    extra = 1


@admin.register(ProjectCategory)
class ProjectCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'status', 'location', 'year', 'is_published', 'order')
    list_filter = ('category', 'status', 'is_published')
    list_editable = ('is_published', 'order')
    search_fields = ('title', 'location', 'client')
    prepopulated_fields = {'slug': ('title',)}
    inlines = [ProjectImageInline]