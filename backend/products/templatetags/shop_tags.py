from decimal import Decimal

from django import template

register = template.Library()


@register.filter
def price(value):
    """60.00 -> '60 ₽', 1500.00 -> '1 500 ₽' (неразрывный пробел между разрядами)."""
    try:
        d = Decimal(str(value))
    except Exception:
        return value
    quantized = d.quantize(Decimal('0.01'))
    if quantized == quantized.to_integral_value():
        int_part = f'{int(quantized):,}'.replace(',', ' ')
        return f'{int_part} ₽'
    return f'{quantized:,.2f}'.replace(',', ' ').replace('.', ',') + ' ₽'


@register.filter
def sub(value, arg):
    """Вычитание для шаблонов."""
    try:
        return Decimal(str(value)) - Decimal(str(arg))
    except Exception:
        return value


@register.filter
def multiply(value, arg):
    """Умножение для шаблонов: {{ price|multiply:qty }}."""
    try:
        return Decimal(str(value)) * int(arg)
    except Exception:
        return value


STATUS_BADGES = {
    'new': {'label': 'Новый', 'classes': 'bg-info-100 text-info-600 dark:bg-info-500/15 dark:text-info-400'},
    'processing': {'label': 'В обработке', 'classes': 'bg-warning-500/15 text-warning-600 dark:bg-warning-500/20 dark:text-warning-500'},
    'shipped': {'label': 'Отправлен', 'classes': 'bg-warning-500/15 text-warning-600 dark:bg-warning-500/20 dark:text-warning-500'},
    'delivered': {'label': 'Доставлен', 'classes': 'bg-success-500/15 text-success-600 dark:bg-success-500/20 dark:text-success-400'},
    'cancelled': {'label': 'Отменён', 'classes': 'bg-danger-500/15 text-danger-600 dark:bg-danger-500/20 dark:text-danger-400'},
}


@register.filter
def status_badge(status):
    """Возвращает {'label': ..., 'classes': ...} для бейджа статуса заказа."""
    return STATUS_BADGES.get(status, {'label': status, 'classes': 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'})


@register.simple_tag(takes_context=True)
def cart_item_qty(context, product):
    """Количество данного товара в корзине (для кнопки «В корзину» -> счётчик)."""
    cart = context.request.session.get('cart', {}) if hasattr(context, 'request') else {}
    return int(cart.get(str(product.id), 0))
