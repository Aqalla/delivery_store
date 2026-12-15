# Delivery Store

Интернет-магазин с доставкой: каталог с категориями и поиском, корзина,
оформление заказа, профиль с фото, заказы со статусами и деталями.

## Стек

- **backend/** — Django 5 + Django REST Framework, SQLite, Token-аутентификация,
  django-cors-headers, Pillow (фото товаров, категорий и аватаров)
- **frontend/** — React 19 + Vite, React Router, Material UI 9, Axios

## Структура

```
backend/
  delivery_store/   # настройки проекта Django
  users/            # профиль (телефон, адрес, фото), регистрация/вход
  products/         # категории и каталог товаров
  orders/           # заказы и позиции заказов
  manage.py
  requirements.txt
frontend/
  src/
    components/     # Navbar, Banner, ProductCard, ProtectedRoute
    contexts/       # AuthContext, CartContext
    pages/          # главная, каталог, корзина, заказ, вход, регистрация,
                    # профиль, заказы, детали заказа, 404
    services/api.js # axios-клиент с токеном
    utils/apiErrors.js # перевод ошибок API на русский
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

## Фронтенд (серверные шаблоны)

Магазин рендерится Django Templates (без SPA). Стек:

- **Tailwind CSS v4** через `django-tailwind-cli` — standalone-бинарник,
  Node.js не нужен. Дизайн-токены (`@theme`: зелёная палитра primary,
  семантические цвета, шрифт Manrope) — в `backend/src/styles/main.css`.
- **HTMX** — живой поиск, добавление в корзину, изменение количества,
  OOB-обновление бейджа корзины и тостов.
- **Alpine.js** — мобильное меню, выпадающее меню профиля, тёмная тема,
  показ/скрытие пароля, автоскрытие тостов.
- **django-widget-tweaks** — единый стиль полей форм.
- Иконки — inline SVG (Heroicons-стиль), без UI-китов.

### Запуск

```bash
cd backend
source venv/bin/activate
pip install -r requirements.txt
python3 manage.py migrate
python3 manage.py tailwind runserver   # runserver + watcher Tailwind
# либо два терминала:
python3 manage.py tailwind watch       # пересборка CSS при изменениях
python3 manage.py runserver            # http://localhost:8000
```

После изменения классов в шаблонах один раз выполнить
`python3 manage.py tailwind build` (watch делает это автоматически).

### Структура шаблонов

```
backend/templates/
  base.html                  # шапка, футер, тосты, HTMX/Alpine/CSRF
  components/                # продуктовые карточки и UI-кирпичи
    header.html footer.html toast.html
    product_card.html add_to_cart.html
    form_field.html empty_state.html pagination.html
  products/                  # home, catalog, product_detail + partials/
  orders/                    # cart, checkout, order_list, order_detail + partials/
  users/                     # login, register, profile
  404.html
```

- Повторяющиеся куски — `{% include 'components/...' %}`.
- Template-теги: `{% load shop_tags %}` → фильтры `price` (60 ₽ / 1 500 ₽),
  `status_badge` (цвета статусов), `multiply`, `sub`, тег `cart_item_qty`.
- Корзина — в сессии (`orders/cart.py`), заказы создаются через
  `orders/services.py` с серверным расчётом цен и доставки.
- HTMX-ветки во views: `request.htmx` → отдаётся partial-шаблон;
  без JS всё работает обычными POST/GET.

## Страницы

| URL | Описание |
|---|---|
| `/` | Главная: баннер, категории, популярные товары |
| `/catalog` | Каталог: поиск `?q=` и фильтр `?category=` |
| `/cart` | Корзина |
| `/checkout` | Оформление заказа |
| `/login`, `/register` | Вход и регистрация |
| `/profile` | Профиль: телефон, адрес, фото |
| `/orders` | Мои заказы |
| `/orders/:id` | Детали заказа (только для владельца) |
| `/404` | Страница не найдена |

## API

| Метод | URL | Описание |
|---|---|---|
| POST | `/api/auth/register/` | регистрация → `{token, user}` (пароль ≥ 8, проверка `validate_password`, `password2`) |
| POST | `/api/auth/login/` | вход → `{token, user}` |
| GET/PATCH | `/api/auth/me/` | профиль (телефон, адрес, аватар — multipart) |
| GET | `/api/categories/` | список категорий |
| GET | `/api/products/?search=&category=` | каталог с поиском и фильтром |
| GET/POST | `/api/orders/` | мои заказы / создать заказ |
| GET | `/api/orders/{id}/` | детали заказа (только владелец, иначе 404) |
| POST | `/api/orders/{id}/cancel/` | отмена нового заказа |

## Бизнес-логика

- **Цены и суммы считает только сервер.** При создании заказа цены
  копируются в `OrderItem.price` (снимок), поэтому изменение цены товара
  не влияет на старые заказы.
- **Доставка:** 200 ₽ при сумме товаров меньше 1500 ₽, иначе бесплатно.
  Стоимость хранится в `Order.delivery_cost` и входит в `Order.total`.
- **Статусы заказа:** `new` → `processing` → `shipped` → `delivered`,
  плюс `cancelled`. Отменить можно только заказ в статусе `new`.
- Пользователь видит только свои заказы и профиль (queryset фильтруется
  по `request.user`).

## Админка

http://localhost:8000/admin/ — товары, категории, заказы (смена статусов)
и профили пользователей.

## Добавить товары и категории

1. Через админку: http://localhost:8000/admin/
   - Товары: Products → Add product (можно указать категорию и фото)
   - Категории: Categories → Add category
2. Через Django shell:

```bash
cd backend && source venv/bin/activate
python3 manage.py shell
```

```python
from products.models import Product, Category
cat = Category.objects.get(name='Бакалея и выпечка')
Product.objects.create(name='Макароны', description='Спагетти, 500 г',
                       price='99.00', category=cat)
```
