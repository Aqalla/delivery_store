"""Корзина хранится в сессии: request.session['cart'] = {product_id: qty}."""

CART_SESSION_KEY = 'cart'
FREE_DELIVERY_FROM = 1500
DELIVERY_COST = 200


def get_cart_items(request):
    """Список кортежей (product, quantity) в порядке добавления."""
    from products.models import Product

    raw = request.session.get(CART_SESSION_KEY, {})
    ids = [int(pid) for pid in raw.keys() if pid.isdigit()]
    products = {p.id: p for p in Product.objects.filter(id__in=ids)}
    return [
        (products[int(pid)], int(qty))
        for pid, qty in raw.items()
        if pid.isdigit() and int(pid) in products
    ]


def cart_count(request):
    raw = request.session.get(CART_SESSION_KEY, {})
    return sum(int(q) for q in raw.values())


def cart_goods_total(request):
    return sum(float(p.price) * q for p, q in get_cart_items(request))


def add_item(request, product, quantity=1):
    cart = request.session.get(CART_SESSION_KEY, {})
    key = str(product.id)
    cart[key] = int(cart.get(key, 0)) + quantity
    request.session[CART_SESSION_KEY] = cart


def set_quantity(request, product_id, quantity):
    cart = request.session.get(CART_SESSION_KEY, {})
    key = str(product_id)
    if key in cart:
        if quantity <= 0:
            cart.pop(key)
        else:
            cart[key] = quantity
        request.session[CART_SESSION_KEY] = cart


def remove_item(request, product_id):
    cart = request.session.get(CART_SESSION_KEY, {})
    cart.pop(str(product_id), None)
    request.session[CART_SESSION_KEY] = cart


def clear_cart(request):
    request.session.pop(CART_SESSION_KEY, None)


def delivery_cost_for(goods_total):
    """То же правило, что и Order.compute_delivery."""
    return 0 if goods_total >= FREE_DELIVERY_FROM else DELIVERY_COST
