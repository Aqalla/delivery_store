from django.contrib.auth.views import LoginView
from django.urls import path

from .page_views import logout, profile, register

urlpatterns = [
    path('register/', register, name='register'),
    path('logout/', logout, name='logout'),
    path('profile/', profile, name='profile'),
    path('login/', LoginView.as_view(
        template_name='users/login.html',
        redirect_authenticated_user=True,
    ), name='login'),
]
