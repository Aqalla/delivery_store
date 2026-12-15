from django.urls import path

from .page_views import (
    cart_add,
    cart_page,
    cart_remove,
    cart_update,
    checkout,
    order_cancel,
    order_detail,
    order_list,
)

urlpatterns = [
    path('cart/', cart_page, name='cart_page'),
    path('cart/add/<int:pk>/', cart_add, name='cart_add'),
    path('cart/update/<int:pk>/', cart_update, name='cart_update'),
    path('cart/remove/<int:pk>/', cart_remove, name='cart_remove'),
    path('checkout/', checkout, name='checkout'),
    path('orders/', order_list, name='order_list'),
    path('orders/<int:pk>/', order_detail, name='order_detail'),
    path('orders/<int:pk>/cancel/', order_cancel, name='order_cancel'),
]
