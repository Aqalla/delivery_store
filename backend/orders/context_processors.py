from .cart import cart_count, cart_goods_total, delivery_cost_for


def cart_summary(request):
    """Данные для бейджа корзины в шапке (на каждой странице)."""
    goods = cart_goods_total(request)
    return {
        'cart_count': cart_count(request),
        'cart_total': goods,
        'cart_delivery': delivery_cost_for(goods),
    }
