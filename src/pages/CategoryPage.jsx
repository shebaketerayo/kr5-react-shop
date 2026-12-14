import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProducts } from '../api/productsApi';
import CatalogControls from '../components/CatalogControls';
import EmptyState from '../components/EmptyState';
import ProductList from '../components/ProductList';
import ProductSkeleton from '../components/ProductSkeleton';
import { filterAndSortProducts, getCategoryInfo } from '../utils/productUtils';

export default function CategoryPage() {
  const { categorySlug } = useParams();
  const categoryInfo = getCategoryInfo(categorySlug);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError('');
        const data = await getProducts({ signal: controller.signal });
        setProducts(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Не удалось загрузить товары категории.');
        }
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [categorySlug]);

  const filtered = useMemo(
    () =>
      filterAndSortProducts(products, {
        search,
        category: categorySlug,
        maxPrice,
        onlyAvailable,
        sortBy,
      }),
    [products, search, categorySlug, maxPrice, onlyAvailable, sortBy]
  );

  function resetFilters() {
    setSearch('');
    setMaxPrice('');
    setSortBy('default');
    setOnlyAvailable(false);
  }

  if (!categoryInfo) {
    return (
      <div className="container section">
        <EmptyState
          title="Категория не найдена"
          description={`Категория "${categorySlug}" отсутствует в каталоге.`}
          action={
            <Link className="button" to="/catalog">
              Перейти в каталог
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container section">
      <nav className="breadcrumbs" aria-label="Путь по сайту">
        <ol>
          <li>
            <Link to="/">Главная</Link>
          </li>
          <li>
            <Link to="/catalog">Каталог</Link>
          </li>
          <li aria-current="page">{categoryInfo.label}</li>
        </ol>
      </nav>

      <div className="page-heading">
        <h1>{categoryInfo.label}</h1>
        <p>{categoryInfo.description}</p>
      </div>

      <div className="catalog-layout">
        <CatalogControls
          search={search}
          onSearchChange={setSearch}
          category={categorySlug}
          onCategoryChange={() => {}}
          maxPrice={maxPrice}
          onMaxPriceChange={setMaxPrice}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onlyAvailable={onlyAvailable}
          onOnlyAvailableChange={setOnlyAvailable}
          onReset={resetFilters}
          hideCategoryFilter
        />

        <section className="catalog-results">
          <div className="section-heading">
            <h2>Товары категории</h2>
            <p className="catalog-count" role="status">
              {loading ? 'Загрузка...' : `Найдено: ${filtered.length}`}
            </p>
          </div>

          {loading && <ProductSkeleton count={3} />}
          {!loading && error && <EmptyState title="Ошибка загрузки" description={error} />}
          {!loading && !error && filtered.length === 0 && (
            <EmptyState
              title="В этой выборке товаров нет"
              description="Измените параметры поиска или сбросьте фильтры."
              action={
                <button type="button" className="button" onClick={resetFilters}>
                  Сбросить фильтры
                </button>
              }
            />
          )}
          {!loading && !error && filtered.length > 0 && <ProductList products={filtered} />}
        </section>
      </div>
    </div>
  );
}
