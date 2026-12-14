import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../api/productsApi';
import EmptyState from '../components/EmptyState';
import { useShop } from '../context/ShopContext';
import { formatPrice, getCategoryLabel } from '../utils/productUtils';

export default function CartPage() {
  const {
    cartItems,
    cartCount,
    subtotal,
    promoCode,
    discount,
    promoValid,
    promoReason,
    finalTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyPromo,
    clearPromo,
  } = useShop();

  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState({ text: '', ok: false });

  function handlePromoSubmit(event) {
    event.preventDefault();
    const result = applyPromo(promoInput);
    setPromoFeedback({ text: result.message, ok: result.ok });
  }

  function handleClearPromo() {
    clearPromo();
    setPromoInput('');
    setPromoFeedback({ text: 'Промокод снят.', ok: false });
  }

  return (
    <div className="container section">
      <nav className="breadcrumbs" aria-label="Путь по сайту">
        <ol>
          <li>
            <Link to="/">Главная</Link>
          </li>
          <li aria-current="page">Корзина</li>
        </ol>
      </nav>

      <div className="page-heading">
        <h1>Корзина</h1>
        <p>
          Товары сохраняются в localStorage. Доступные промокоды: <strong>STUDY10</strong> (-10%) и{' '}
          <strong>DESK500</strong> (-500 ₽ от 3 000 ₽).
        </p>
      </div>

      {cartItems.length === 0 ? (
        <EmptyState
          title="Корзина пока пуста"
          description="Добавьте товары из каталога, чтобы рассчитать итоговую стоимость заказа."
          action={
            <Link className="button" to="/catalog">
              Перейти в каталог
            </Link>
          }
        />
      ) : (
        <div className="cart-layout">
          <section className="cart-list" aria-label="Товары в корзине">
            {cartItems.map((item) => (
              <article key={item.id} className="cart-item">
                <img
                  className="cart-item__image"
                  src={getImageUrl(item.image)}
                  alt={item.title}
                  width="160"
                  height="100"
                />

                <div className="cart-item__info">
                  <p className="product-card__category">{getCategoryLabel(item.category)}</p>
                  <Link className="cart-item__title" to={`/catalog/${item.id}`}>
                    {item.title}
                  </Link>
                  <p className="cart-item__unit">{formatPrice(item.price)} за шт.</p>
                </div>

                <div className="cart-item__controls">
                  <div className="qty-control">
                    <button
                      type="button"
                      className="qty-control__btn"
                      aria-label={`Уменьшить количество: ${item.title}`}
                      onClick={() => updateQuantity(item.id, -1)}
                    >
                      -
                    </button>
                    <span className="qty-control__value">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-control__btn"
                      aria-label={`Увеличить количество: ${item.title}`}
                      onClick={() => updateQuantity(item.id, 1)}
                    >
                      +
                    </button>
                  </div>

                  <p className="cart-item__total">{formatPrice(item.price * item.quantity)}</p>

                  <button
                    type="button"
                    className="button button--secondary button--small"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Удалить
                  </button>
                </div>
              </article>
            ))}
          </section>

          <aside className="cart-summary" aria-labelledby="cart-summary-title">
            <h2 id="cart-summary-title">Итого</h2>
            <dl className="summary-rows">
              <div className="summary-row">
                <dt>Товаров</dt>
                <dd>{cartCount} шт.</dd>
              </div>
              <div className="summary-row">
                <dt>Сумма без скидки</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="summary-row summary-row--discount">
                  <dt>Скидка ({promoCode})</dt>
                  <dd>-{formatPrice(discount)}</dd>
                </div>
              )}
              <div className="summary-row summary-row--total">
                <dt>К оплате</dt>
                <dd>{formatPrice(finalTotal)}</dd>
              </div>
            </dl>

            <form className="promo-form" onSubmit={handlePromoSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="promo-input">Промокод</label>
                <div className="promo-form__row">
                  <input
                    id="promo-input"
                    type="text"
                    value={promoInput}
                    onChange={(event) => setPromoInput(event.target.value)}
                    placeholder="STUDY10 или DESK500"
                  />
                  <button className="button button--secondary" type="submit">
                    Применить
                  </button>
                </div>
              </div>

              {(promoFeedback.text || (promoCode && !promoValid && promoReason)) && (
                <p
                  className={
                    promoFeedback.ok ? 'promo-status is-success' : 'promo-status is-error'
                  }
                  role="status"
                >
                  {promoCode && !promoValid && promoReason ? promoReason : promoFeedback.text}
                </p>
              )}

              {promoCode && (
                <button
                  type="button"
                  className="button button--ghost button--small"
                  onClick={handleClearPromo}
                >
                  Снять промокод
                </button>
              )}
            </form>

            <div className="cart-summary__actions">
              <Link className="button" to="/order?from=cart">
                Оформить заявку
              </Link>
              <button type="button" className="button button--secondary" onClick={clearCart}>
                Очистить корзину
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
