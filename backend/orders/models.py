from django.conf import settings
from django.db import models

from products.models import Product

FREE_DELIVERY_FROM = 1500
DELIVERY_COST = 200


class Order(models.Model):
    class Status(models.TextChoices):
        NEW = 'new', 'Новый'
        PROCESSING = 'processing', 'В обработке'
        SHIPPED = 'shipped', 'Отправлен'
        DELIVERED = 'delivered', 'Доставлен'
        CANCELLED = 'cancelled', 'Отменён'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='orders')
    full_name = models.CharField('Имя', max_length=255, blank=True)
    email = models.EmailField('Email', blank=True)
    phone = models.CharField('Телефон', max_length=32)
    city = models.CharField('Город', max_length=128, blank=True)
    postal_code = models.CharField('Почтовый индекс', max_length=16, blank=True)
    address = models.CharField('Адрес доставки', max_length=512)
    comment = models.TextField('Комментарий', blank=True)
    status = models.CharField('Статус', max_length=20, choices=Status.choices, default=Status.NEW)
    delivery_cost = models.DecimalField('Стоимость доставки', max_digits=10, decimal_places=2, default=0)
    total = models.DecimalField('Сумма', max_digits=12, decimal_places=2, default=0)
    created_at = models.DateTimeField('Создан', auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Заказ'
        verbose_name_plural = 'Заказы'

    def __str__(self):
        return f'Заказ #{self.pk} — {self.user.username}'

    @staticmethod
    def compute_delivery(goods_total):
        return 0 if goods_total >= FREE_DELIVERY_FROM else DELIVERY_COST


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name='order_items')
    quantity = models.PositiveIntegerField('Количество')
    price = models.DecimalField('Цена за единицу', max_digits=10, decimal_places=2)

    def __str__(self):
        return f'{self.product.name} x{self.quantity}'
