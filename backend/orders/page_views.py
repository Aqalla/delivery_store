from decimal import Decimal

from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST

from products.models import Product

from .cart import (
    DELIVERY_COST,
    FREE_DELIVERY_FROM,
    add_item,
    cart_count,
    cart_goods_total,
    clear_cart,
    delivery_cost_for,
    get_cart_items,
    remove_item,
    set_quantity,
)
from .forms import OrderForm
from .models import Order
from .services import place_order


def _cart_context(request):
    items = get_cart_items(request)
    goods = cart_goods_total(request)
    delivery = delivery_cost_for(goods)
    return {
        'items': items,
        'goods_total': goods,
        'delivery_cost': delivery,
        'total': goods + delivery,
        'free_from': FREE_DELIVERY_FROM,
        'delivery_price': DELIVERY_COST,
        'remaining': max(FREE_DELIVERY_FROM - goods, 0),
        'progress_pct': min(round(goods / FREE_DELIVERY_FROM * 100), 100),
        'item_count': sum(q for _, q in items),
        'catalog_url': '/catalog/',
    }


def _back(request, fallback):
    return redirect(request.META.get('HTTP_REFERER') or fallback)


# ---------- Корзина ----------

def cart_page(request):
    context = _cart_context(request)
    template = 'orders/partials/cart_content.html' if request.htmx else 'orders/cart.html'
    return render(request, template, context)


@require_POST
def cart_add(request, pk):
    product = get_object_or_404(Product, pk=pk)
    try:
        qty = max(1, int(request.POST.get('qty', 1)))
    except ValueError:
        qty = 1
    add_item(request, product, qty)
    messages.success(request, f'«{product.name}» добавлен в корзину')
    context = {'product': product, 'qty': cart_session_qty(request, product)}
    if request.htmx:
        return render(request, 'orders/partials/add_to_cart_result.html', context)
    return _back(request, 'cart_page')


def cart_session_qty(request, product):
    return int(request.session.get('cart', {}).get(str(product.id), 0))


@require_POST
def cart_update(request, pk):
    product = get_object_or_404(Product, pk=pk)
    try:
        qty = int(request.POST.get('qty', 0))
    except ValueError:
        qty = 0
    set_quantity(request, pk, qty)
    if request.htmx:
        if request.headers.get('HX-Target') == 'cart-content':
            return render(request, 'orders/partials/cart_content.html', _cart_context(request))
        return render(request, 'orders/partials/add_to_cart_result.html', {
            'product': product,
            'qty': cart_session_qty(request, product),
        })
    return redirect('cart_page')


@require_POST
def cart_remove(request, pk):
    product = get_object_or_404(Product, pk=pk)
    remove_item(request, pk)
    messages.success(request, f'«{product.name}» удалён из корзины')
    if request.htmx:
        return render(request, 'orders/partials/cart_content.html', _cart_context(request))
    return redirect('cart_page')


# ---------- Оформление и заказы ----------

@login_required
def checkout(request):
    items = get_cart_items(request)
    if not items:
        messages.info(request, 'Корзина пуста — добавьте товары.')
        return redirect('cart_page')

    initial = {
        'full_name': request.user.get_full_name() or request.user.username,
        'email': request.user.email or '',
        'phone': getattr(getattr(request.user, 'profile', None), 'phone', ''),
        'address': getattr(getattr(request.user, 'profile', None), 'address', ''),
    }
    if request.method == 'POST':
        form = OrderForm(request.POST)
        if form.is_valid():
            order = place_order(request.user, items, form.cleaned_data)
            clear_cart(request)
            messages.success(request, f'Заказ #{order.pk} оформлен!')
            return redirect('order_detail', pk=order.pk)
    else:
        form = OrderForm(initial=initial)

    context = {**_cart_context(request), 'form': form}
    return render(request, 'orders/checkout.html', context)


@login_required
def order_list(request):
    orders = Order.objects.filter(user=request.user).prefetch_related('items__product')
    return render(request, 'orders/order_list.html', {'orders': orders})


@login_required
def order_detail(request, pk):
    order = get_object_or_404(
        Order.objects.prefetch_related('items__product').filter(user=request.user),
        pk=pk,
    )
    return render(request, 'orders/order_detail.html', {'order': order})


@login_required
@require_POST
def order_cancel(request, pk):
    order = get_object_or_404(Order, pk=pk, user=request.user)
    if order.status == Order.Status.NEW:
        order.status = Order.Status.CANCELLED
        order.save(update_fields=['status'])
        messages.success(request, f'Заказ #{order.pk} отменён.')
    else:
        messages.error(request, 'Отменить можно только новый заказ.')
    return redirect('order_detail', pk=pk)
