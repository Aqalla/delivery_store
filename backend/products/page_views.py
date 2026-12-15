from django.core.paginator import Paginator
from django.db.models import Q
from django.shortcuts import get_object_or_404, render

from .models import Category, Product

PER_PAGE = 12
SORTS = {
    '': ('-created_at', 'Сначала новые'),
    'price_asc': ('price', 'Сначала дешевле'),
    'price_desc': ('-price', 'Сначала дороже'),
    'name': ('name', 'По названию'),
}


def home(request):
    categories = Category.objects.prefetch_related('products').all()
    products = Product.objects.select_related('category').filter(in_stock=True)[:8]
    return render(request, 'products/home.html', {
        'categories': categories,
        'products': products,
    })


def catalog(request):
    qs = Product.objects.select_related('category').all()
    q = request.GET.get('q', '').strip()
    category_id = request.GET.get('category', '')
    sort = request.GET.get('sort', '')
    if sort not in SORTS:
        sort = ''

    if q:
        qs = qs.filter(Q(name__icontains=q) | Q(description__icontains=q))
    if category_id:
        qs = qs.filter(category_id=category_id)
    qs = qs.order_by(SORTS[sort][0])

    categories = Category.objects.all()
    active_category = categories.filter(id=category_id).first() if category_id else None

    # Строка GET-параметров без page — для ссылок пагинации и сортировки
    params = request.GET.copy()
    params.pop('page', None)
    qs_string = params.urlencode()

    paginator = Paginator(qs, PER_PAGE)
    page_obj = paginator.get_page(request.GET.get('page'))

    context = {
        'categories': categories,
        'active_category': active_category,
        'page_obj': page_obj,
        'q': q,
        'category_id': category_id,
        'sort': sort,
        'sorts': SORTS,
        'qs_string': qs_string,
        'catalog_url': '/catalog/',
    }
    template = 'products/partials/catalog_results.html' if request.htmx else 'products/catalog.html'
    return render(request, template, context)


def product_detail(request, pk):
    product = get_object_or_404(Product.objects.select_related('category'), pk=pk)
    related = (
        Product.objects.select_related('category')
        .filter(in_stock=True)
        .exclude(pk=pk)
    )
    if product.category_id:
        related = related.filter(category_id=product.category_id)
    related = list(related[:4]) or list(Product.objects.select_related('category').filter(in_stock=True).exclude(pk=pk)[:4])
    return render(request, 'products/product_detail.html', {
        'product': product,
        'related': related,
    })


def search_suggest(request):
    """HTMX-подсказки поиска: до 6 товаров по названию/описанию."""
    q = request.GET.get('q', '').strip()
    products = []
    if q:
        products = Product.objects.select_related('category').filter(
            Q(name__icontains=q) | Q(description__icontains=q)
        )[:6]
    return render(request, 'products/partials/search_suggest.html', {'products': products, 'q': q})
