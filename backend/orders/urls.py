from django.urls import path

from .views import OrderCancelView, OrderListCreateView

urlpatterns = [
    path('', OrderListCreateView.as_view(), name='order-list'),
    path('<int:pk>/cancel/', OrderCancelView.as_view(), name='order-cancel'),
]
