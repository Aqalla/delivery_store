from django import forms


class OrderForm(forms.Form):
    full_name = forms.CharField(label='ФИО', max_length=255)
    email = forms.EmailField(label='Email')
    phone = forms.CharField(label='Телефон', max_length=32)
    city = forms.CharField(label='Город', max_length=128)
    postal_code = forms.CharField(label='Почтовый индекс', max_length=16, required=False)
    address = forms.CharField(label='Адрес доставки', widget=forms.Textarea(attrs={'rows': 2}))
    comment = forms.CharField(label='Комментарий', required=False, widget=forms.Textarea(attrs={'rows': 2}))
