import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getImageUrl, getProductById } from '../api/productsApi';
import EmptyState from '../components/EmptyState';
import { useShop } from '../context/ShopContext';
import { formatPrice, getCategoryLabel } from '../utils/productUtils';

export default function ProductPage() {
  const { productId } = useParams();
  const { addToCart, isFavorite, toggleFavorite } = useShop();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProduct = useCallback(
    async (signal) => {
      try {
        setLoading(true);
        setError('');
        const found = await getProductById(productId, { signal });
        setProduct(found);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Не удалось загрузить данные о товаре.');
        }
      } finally {
        setLoading(false);
      }
    },
    [productId]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadProduct(controller.signal);
    return () => controller.abort();
  }, [loadProduct]);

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
          <li aria-current="page">{product ? product.title : 'Товар'}</li>
        </ol>
      </nav>

      {loading && (
        <div className="info-block" role="status">
          Загрузка карточки товара...
        </div>
      )}

      {!loading && error && (
        <EmptyState
          title="Ошибка загрузки"
          description={error}
          action={
            <button type="button" className="button" onClick={() => loadProduct()}>
              Повторить загрузку
            </button>
          }
        />
      )}

      {!loading && !error && !product && (
        <EmptyState
          title="Товар не найден"
          description={`Товар с идентификатором «${productId}» отсутствует в каталоге.`}
          action={
            <Link className="button" to="/catalog">
              Вернуться в каталог
            </Link>
          }
        />
      )}

      {!loading && !error && product && (
        <>
          <article className="product-details">
            <div className="product-details__intro">
              <Link className="product-card__category" to={`/category/${product.category}`}>
                {getCategoryLabel(product.category)}
              </Link>
              <h1>{product.title}</h1>
              <div className="product-details__meta">
                <span
                  className={
                    product.isAvailable
                      ? 'status-badge status-badge--available'
                      : 'status-badge status-badge--unavailable'
                  }
                >
                  {product.isAvailable ? 'В наличии' : 'Нет в наличии'}
                </span>
                <span className="product-card__rating">★ {product.rating.toFixed(1)} / 5</span>
              </div>
              <p className="product-details__text">{product.description}</p>
              <p className="product-details__price">{formatPrice(product.price)}</p>

              <div className="form-actions">
                <button
                  type="button"
                  className="button"
                  disabled={!product.isAvailable}
                  onClick={() => addToCart(product)}
                >
                  {product.isAvailable ? 'Добавить в корзину' : 'Нет в наличии'}
                </button>
                <button
                  type="button"
                  className="button button--secondary"
                  aria-pressed={isFavorite(product.id)}
                  onClick={() => toggleFavorite(product)}
                >
                  {isFavorite(product.id) ? 'В избранном ★' : 'В избранное ☆'}
                </button>
                <Link className="button button--ghost" to={`/order?product=${product.id}`}>
                  Оформить заявку
                </Link>
              </div>
            </div>

            <img
              className="product-details__image"
              src={getImageUrl(product.image)}
              alt={product.title}
              width="800"
              height="500"
            />

            <section className="product-specs" aria-labelledby="specs-title">
              <h2 id="specs-title">Характеристики</h2>
              <div className="table-wrapper">
                <table className="product-table">
                  <caption className="visually-hidden">Характеристики {product.title}</caption>
                  <tbody>
                    {product.specs.map((spec) => (
                      <tr key={spec.label}>
                        <th scope="row">{spec.label}</th>
                        <td>{spec.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </article>

          <p className="return-link">
            <Link to="/catalog">Вернуться в каталог</Link>
          </p>
        </>
      )}
    </div>
  );
}
