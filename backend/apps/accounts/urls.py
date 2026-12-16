from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView, LoginView, MeView, ActivityPingView,
    LogoutView, UsersListView, UnlockUserView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('me/', MeView.as_view(), name='me'),
    path('activity/', ActivityPingView.as_view(), name='activity_ping'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('users/', UsersListView.as_view(), name='users_list'),
    path('users/<int:user_id>/unlock/', UnlockUserView.as_view(), name='unlock_user'),
]
