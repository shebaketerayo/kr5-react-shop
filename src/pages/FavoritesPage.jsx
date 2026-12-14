import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../api/productsApi';
import EmptyState from '../components/EmptyState';
import ProductList from '../components/ProductList';
import ProductSkeleton from '../components/ProductSkeleton';
import { useShop } from '../context/ShopContext';

export default function FavoritesPage() {
  const { favoriteIds } = useShop();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        const data = await getProducts({ signal: controller.signal });
        setProducts(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Не удалось загрузить избранные товары.');
        }
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, []);

  const favoriteProducts = products.filter((item) => favoriteIds.includes(item.id));

  return (
    <div className="container section">
      <nav className="breadcrumbs" aria-label="Путь по сайту">
        <ol>
          <li>
            <Link to="/">Главная</Link>
          </li>
          <li aria-current="page">Избранное</li>
        </ol>
      </nav>

      <div className="page-heading">
        <h1>Избранные товары</h1>
        <p>Список сохраняется в localStorage и доступен при повторном открытии сайта.</p>
      </div>

      {loading && <ProductSkeleton count={3} />}
      {!loading && error && <EmptyState title="Ошибка загрузки" description={error} />}
      {!loading && !error && favoriteProducts.length === 0 && (
        <EmptyState
          title="В избранном пока пусто"
          description="Нажмите на звёздочку на карточке товара в каталоге, чтобы сохранить его здесь."
          action={
            <Link className="button" to="/catalog">
              Перейти в каталог
            </Link>
          }
        />
      )}
      {!loading && !error && favoriteProducts.length > 0 && (
        <ProductList products={favoriteProducts} />
      )}
    </div>
  );
}
