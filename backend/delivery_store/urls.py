"""
URL configuration for delivery_store project.
"""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.shortcuts import render
from django.urls import include, path

urlpatterns = [
    path('admin/', admin.site.urls),
    # API (DRF)
    path('api/auth/', include('users.urls')),
    path('api/', include('products.urls')),
    path('api/orders/', include('orders.urls')),
    # Серверный фронтенд (Django Templates)
    path('', include('users.page_urls')),
    path('', include('orders.page_urls')),
    path('', include('products.page_urls')),
]


def page_not_found(request, exception=None):
    return render(request, '404.html', status=404)


handler404 = page_not_found

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
