import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getImageUrl, getProducts } from '../api/productsApi';
import ProductList from '../components/ProductList';
import ProductSkeleton from '../components/ProductSkeleton';
import { PRODUCT_CATEGORIES } from '../utils/productUtils';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError('');
        const list = await getProducts({ signal: controller.signal });
        setProducts(list);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Не удалось загрузить популярные товары.');
        }
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, []);

  const popularProducts = products.filter((item) => item.badge === 'Хит').slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <h1>Аксессуары для рабочего места</h1>
            <p>
              Клавиатуры, мыши, коврики и подставки для учёбы и работы. SPA-версия каталога с
              быстрой навигацией, корзиной и оформлением заявки.
            </p>
            <div className="form-actions">
              <Link className="button" to="/catalog">
                Перейти в каталог
              </Link>
              <Link className="button button--secondary" to="/order">
                Оставить заявку
              </Link>
            </div>
          </div>

          <picture className="hero__picture">
            <source
              type="image/webp"
              srcSet={`${getImageUrl('images/hero-400.webp')} 400w, ${getImageUrl(
                'images/hero-800.webp'
              )} 800w, ${getImageUrl('images/hero-1200.webp')} 1200w`}
              sizes="(min-width: 80rem) 36rem, (min-width: 48rem) 45vw, calc(100vw - 2rem)"
            />
            <img
              src={getImageUrl('images/hero.jpg')}
              alt="Рабочий стол с монитором, клавиатурой и мышью"
              width="1680"
              height="1119"
              fetchPriority="high"
            />
          </picture>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>Категории каталога</h2>
          <div className="categories-grid">
            {PRODUCT_CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                className="category-tile"
                to={`/category/${category.slug}`}
              >
                <strong>{category.label}</strong>
                <span>{category.description}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--muted">
        <div className="container">
          <div className="section-heading">
            <h2>Популярные товары</h2>
            <Link to="/catalog">Весь каталог</Link>
          </div>

          {loading && <ProductSkeleton count={3} />}

          {!loading && error && (
            <div className="info-block form-status--error" role="alert">
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && <ProductList products={popularProducts} />}
        </div>
      </section>
    </>
  );
}
