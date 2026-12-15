"""Создание заказа из корзины в сессии.

Цены берутся из базы на момент оформления — клиенту не доверяем.
Правило доставки то же, что и в Order.compute_delivery.
"""

from django.db import transaction

from .models import Order, OrderItem


def place_order(user, cart_items, data):
    """cart_items — список (Product, qty) из orders.cart.get_cart_items."""
    with transaction.atomic():
        order = Order.objects.create(
            user=user,
            full_name=data.get('full_name', ''),
            email=data.get('email', ''),
            phone=data['phone'],
            city=data.get('city', ''),
            postal_code=data.get('postal_code', ''),
            address=data['address'],
            comment=data.get('comment', ''),
        )
        goods_total = 0
        for product, qty in cart_items:
            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=qty,
                price=product.price,
            )
            goods_total += product.price * qty
        order.delivery_cost = Order.compute_delivery(goods_total)
        order.total = goods_total + order.delivery_cost
        order.save(update_fields=['delivery_cost', 'total'])
        return order
