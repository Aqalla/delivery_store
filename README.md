# Delivery Store

Интернет-магазин с доставкой: каталог товаров, корзина, оформление заказа,
профиль с телефоном и адресом, мои заказы со статусами.

## Стек

- **backend/** — Django 5 + Django REST Framework, SQLite, Token-аутентификация,
  django-cors-headers, Pillow (фото товаров)
- **frontend/** — React 19 + Vite, React Router, Material UI, Axios

## Структура

```
backend/
  delivery_store/   # настройки проекта Django
  users/            # профиль (телефон, адрес), регистрация/вход
  products/         # каталог товаров
  orders/           # заказы и позиции заказов
  manage.py
  requirements.txt
frontend/
  src/
    components/     # Navbar, ProductCard, ProtectedRoute
    contexts/       # AuthContext, CartContext
    pages/          # каталог, корзина, заказ, вход, регистрация, профиль, заказы
    services/api.js # axios-клиент с токеном
```

## Запуск

### Backend (терминал 1)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python3 manage.py migrate
python3 manage.py createsuperuser   # для входа в /admin/
python3 manage.py runserver          # API: http://localhost:8000/api
```

### Frontend (терминал 2)

```bash
cd frontend
npm install
npm run dev                          # http://localhost:3000
```

## API

| Метод | URL | Описание |
|---|---|---|
| POST | `/api/auth/register/` | регистрация → `{token, user}` |
| POST | `/api/auth/login/` | вход → `{token, user}` |
| GET/PATCH | `/api/auth/me/` | профиль (телефон, адрес) |
| GET | `/api/products/?search=...` | каталог с поиском |
| GET/POST | `/api/orders/` | мои заказы / создать заказ |
| POST | `/api/orders/{id}/cancel/` | отмена нового заказа |

Цены и сумму заказа считает только сервер (по снимку цены в `OrderItem`).

## Админка

http://localhost:8000/admin/ — товары (название, описание, цена, фото,
наличие) и статусы заказов (`new` → `processing` → `delivered`,
`cancelled`).

## Добавить товары

1. Через админку: откройте http://localhost:8000/admin/products/product/
   → «Add product», загрузите фото.
2. Через shell:

```bash
cd backend && source venv/bin/activate
python3 manage.py shell
```

```python
from products.models import Product
Product.objects.create(name='Хлеб', description='Бородинский', price='120.00')
```

3. Через API (нужен токен администратора или любой валидный токен + права —
   проще всего через админку).
