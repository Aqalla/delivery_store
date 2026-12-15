from django.contrib.auth.models import User
from django.db import models


class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    phone = models.CharField('Телефон', max_length=32, blank=True)
    address = models.CharField('Адрес доставки', max_length=512, blank=True)
    avatar = models.ImageField('Фото профиля', upload_to='avatars/', blank=True)

    def __str__(self):
        return self.user.username
