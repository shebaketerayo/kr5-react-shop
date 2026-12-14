import { Link } from 'react-router-dom';
import { getImageUrl } from '../api/productsApi';
import { useShop } from '../context/ShopContext';
import { formatPrice, getCategoryLabel } from '../utils/productUtils';

export default function ProductCard({ product }) {
  const { addToCart, isFavorite, toggleFavorite } = useShop();
  const favorite = isFavorite(product.id);

  return (
    <article
      className={product.isAvailable ? 'product-card' : 'product-card product-card--unavailable'}
    >
      <div className="product-card__media">
        <img
          className="product-card__image"
          src={getImageUrl(product.image)}
          alt={product.title}
          width="800"
          height="500"
          loading="lazy"
        />
        {product.badge && <span className="product-card__badge">{product.badge}</span>}
        <button
          type="button"
          className={favorite ? 'favorite-toggle is-active' : 'favorite-toggle'}
          aria-pressed={favorite}
          aria-label={
            favorite
              ? `Убрать из избранного: ${product.title}`
              : `Добавить в избранное: ${product.title}`
          }
          onClick={() => toggleFavorite(product)}
        >
          {favorite ? '★' : '☆'}
        </button>
      </div>

      <div className="product-card__content">
        <div className="product-card__meta">
          <Link className="product-card__category" to={`/category/${product.category}`}>
            {getCategoryLabel(product.category)}
          </Link>
          <span className="product-card__rating">★ {product.rating.toFixed(1)}</span>
        </div>

        <h3 className="product-card__title">
          <Link className="product-card__title-link" to={`/catalog/${product.id}`}>
            {product.title}
          </Link>
        </h3>

        <p className="product-card__text">{product.shortDescription}</p>

        <p
          className={
            product.isAvailable
              ? 'status-badge status-badge--available'
              : 'status-badge status-badge--unavailable'
          }
        >
          {product.isAvailable ? 'В наличии' : 'Нет в наличии'}
        </p>

        <p className="product-card__price">{formatPrice(product.price)}</p>

        <div className="product-card__actions">
          <button
            type="button"
            className="button"
            disabled={!product.isAvailable}
            onClick={() => addToCart(product)}
          >
            {product.isAvailable ? 'В корзину' : 'Нет в наличии'}
          </button>
          <Link className="button button--secondary" to={`/catalog/${product.id}`}>
            Подробнее
          </Link>
        </div>
      </div>
    </article>
  );
}
