from django.db import transaction
from rest_framework import serializers

from products.models import Product
from products.serializers import ProductSerializer

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)

    class Meta:
        model = OrderItem
        fields = ['product', 'quantity', 'price']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'phone', 'address', 'comment', 'status', 'status_display', 'total', 'items', 'created_at']
        read_only_fields = ['id', 'status', 'total', 'items', 'created_at']


class OrderCreateSerializer(serializers.Serializer):
    items = serializers.ListField(child=serializers.DictField(), allow_empty=False)
    phone = serializers.CharField(max_length=32)
    address = serializers.CharField(max_length=512)
    comment = serializers.CharField(required=False, allow_blank=True, default='')

    def validate_items(self, items):
        cleaned = []
        for item in items:
            try:
                product = Product.objects.get(pk=item.get('product'), in_stock=True)
                quantity = int(item.get('quantity', 0))
            except (Product.DoesNotExist, ValueError, TypeError):
                raise serializers.ValidationError('Некорректная позиция в заказе.')
            if quantity < 1:
                raise serializers.ValidationError('Количество должно быть больше нуля.')
            cleaned.append({'product': product, 'quantity': quantity})
        return cleaned

    @transaction.atomic
    def create(self, validated_data):
        order = Order.objects.create(
            user=self.context['request'].user,
            phone=validated_data['phone'],
            address=validated_data['address'],
            comment=validated_data.get('comment', ''),
        )
        total = 0
        for item in validated_data['items']:
            line_total = item['product'].price * item['quantity']
            OrderItem.objects.create(
                order=order,
                product=item['product'],
                quantity=item['quantity'],
                price=item['product'].price,
            )
            total += line_total
        order.total = total
        order.save(update_fields=['total'])
        return order
