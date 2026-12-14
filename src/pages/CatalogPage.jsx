import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../api/productsApi';
import CatalogControls from '../components/CatalogControls';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import ProductList from '../components/ProductList';
import ProductSkeleton from '../components/ProductSkeleton';
import { filterAndSortProducts } from '../utils/productUtils';

const ITEMS_PER_PAGE = 6;

export default function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const loadProducts = useCallback(async ({ simulateError = false, signal } = {}) => {
    try {
      setLoading(true);
      setError('');
      const data = await getProducts({ simulateError, signal });
      setProducts(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Не удалось загрузить каталог товаров.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadProducts({ signal: controller.signal });
    return () => controller.abort();
  }, [loadProducts]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        search,
        category,
        maxPrice,
        onlyAvailable,
        sortBy,
      }),
    [products, search, category, maxPrice, onlyAvailable, sortBy]
  );

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  function handleResetFilters() {
    setSearch('');
    setCategory('');
    setMaxPrice('');
    setSortBy('default');
    setOnlyAvailable(false);
    setCurrentPage(1);
  }

  return (
    <div className="container section">
      <nav className="breadcrumbs" aria-label="Путь по сайту">
        <ol>
          <li>
            <Link to="/">Главная</Link>
          </li>
          <li aria-current="page">Каталог</li>
        </ol>
      </nav>

      <div className="page-heading">
        <h1>Каталог товаров</h1>
        <p>Поиск по названию, фильтрация по категории и цене, сортировка и пагинация.</p>
      </div>

      <div className="catalog-layout">
        <CatalogControls
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setCurrentPage(1);
          }}
          category={category}
          onCategoryChange={(val) => {
            setCategory(val);
            setCurrentPage(1);
          }}
          maxPrice={maxPrice}
          onMaxPriceChange={(val) => {
            setMaxPrice(val);
            setCurrentPage(1);
          }}
          sortBy={sortBy}
          onSortChange={(val) => {
            setSortBy(val);
            setCurrentPage(1);
          }}
          onlyAvailable={onlyAvailable}
          onOnlyAvailableChange={(val) => {
            setOnlyAvailable(val);
            setCurrentPage(1);
          }}
          onReset={handleResetFilters}
        />

        <section className="catalog-results" aria-labelledby="catalog-title">
          <div className="section-heading">
            <h2 id="catalog-title">Товары</h2>
            <div className="catalog-toolbar">
              <p className="catalog-count" role="status">
                {loading
                  ? 'Загрузка...'
                  : `Найдено ${filteredProducts.length} из ${products.length}`}
              </p>
              <button
                type="button"
                className="button button--ghost button--small"
                onClick={() => loadProducts({ simulateError: true })}
              >
                Проверить ошибку API
              </button>
            </div>
          </div>

          {loading && <ProductSkeleton count={6} />}

          {!loading && error && (
            <EmptyState
              title="Ошибка загрузки каталога"
              description={error}
              action={
                <button
                  type="button"
                  className="button"
                  onClick={() => loadProducts({ simulateError: false })}
                >
                  Повторить загрузку
                </button>
              }
            />
          )}

          {!loading && !error && filteredProducts.length === 0 && (
            <EmptyState
              title="Ничего не найдено"
              description={
                search.trim()
                  ? `По запросу "${search.trim()}" и выбранным фильтрам товары не найдены.`
                  : 'По выбранным фильтрам подходящих товаров не найдено.'
              }
              action={
                <button type="button" className="button" onClick={handleResetFilters}>
                  Сбросить поиск и фильтры
                </button>
              }
            />
          )}

          {!loading && !error && pageItems.length > 0 && (
            <>
              <ProductList products={pageItems} />
              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
