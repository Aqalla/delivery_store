from django.urls import path

from .page_views import catalog, home, product_detail, search_suggest

urlpatterns = [
    path('', home, name='home'),
    path('catalog/', catalog, name='catalog'),
    path('product/<int:pk>/', product_detail, name='product_detail'),
    path('htmx/search-suggest/', search_suggest, name='search_suggest'),
]
