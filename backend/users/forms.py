from django import forms
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError

from .models import Profile

User = get_user_model()


class RegisterForm(forms.Form):
    username = forms.CharField(label='Имя пользователя', max_length=150)
    email = forms.EmailField(label='Email', required=False)
    password = forms.CharField(label='Пароль', widget=forms.PasswordInput)
    password2 = forms.CharField(label='Повторите пароль', widget=forms.PasswordInput)
    phone = forms.CharField(label='Телефон', max_length=32, required=False)
    address = forms.CharField(label='Адрес доставки', required=False)

    def clean_username(self):
        username = self.cleaned_data['username']
        if User.objects.filter(username=username).exists():
            raise forms.ValidationError('Это имя пользователя уже занято.')
        return username

    def clean_password(self):
        password = self.cleaned_data['password']
        try:
            validate_password(password)
        except DjangoValidationError as exc:
            raise forms.ValidationError(exc.messages)
        return password

    def clean(self):
        cleaned = super().clean()
        if cleaned.get('password') and cleaned.get('password2') != cleaned['password']:
            self.add_error('password2', 'Пароли не совпадают.')
        return cleaned


class ProfileForm(forms.ModelForm):
    class Meta:
        model = Profile
        fields = ['phone', 'address', 'avatar']
        labels = {
            'phone': 'Телефон',
            'address': 'Адрес доставки',
            'avatar': 'Фото профиля',
        }
        widgets = {
            'address': forms.Textarea(attrs={'rows': 2}),
        }
