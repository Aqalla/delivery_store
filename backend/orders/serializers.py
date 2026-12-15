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
        fields = [
            'id', 'full_name', 'email', 'phone', 'city', 'postal_code',
            'address', 'comment', 'status', 'status_display',
            'delivery_cost', 'total', 'items', 'created_at',
        ]
        read_only_fields = fields


class OrderCreateSerializer(serializers.Serializer):
    items = serializers.ListField(child=serializers.DictField(), allow_empty=False)
    full_name = serializers.CharField(max_length=255, required=False, allow_blank=True, default='')
    email = serializers.EmailField(required=False, allow_blank=True, default='')
    phone = serializers.CharField(max_length=32)
    city = serializers.CharField(max_length=128, required=False, allow_blank=True, default='')
    postal_code = serializers.CharField(max_length=16, required=False, allow_blank=True, default='')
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
            full_name=validated_data.get('full_name', ''),
            email=validated_data.get('email', ''),
            phone=validated_data['phone'],
            city=validated_data.get('city', ''),
            postal_code=validated_data.get('postal_code', ''),
            address=validated_data['address'],
            comment=validated_data.get('comment', ''),
        )
        goods_total = 0
        for item in validated_data['items']:
            OrderItem.objects.create(
                order=order,
                product=item['product'],
                quantity=item['quantity'],
                price=item['product'].price,
            )
            goods_total += item['product'].price * item['quantity']
        order.delivery_cost = Order.compute_delivery(goods_total)
        order.total = goods_total + order.delivery_cost
        order.save(update_fields=['delivery_cost', 'total'])
        return order
