import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getProducts, submitOrderRequest } from '../api/productsApi';
import FormField from '../components/FormField';
import { useShop } from '../context/ShopContext';
import { validateOrderForm } from '../utils/formValidation';
import { formatPrice } from '../utils/productUtils';

const DRAFT_KEY = 'kr5_order_draft';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  topic: '',
  productId: '',
  comment: '',
  agreement: false,
};

function loadSavedDraft() {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return EMPTY_FORM;
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      topic: typeof parsed.topic === 'string' ? parsed.topic : '',
      productId: typeof parsed.productId === 'string' ? parsed.productId : '',
      comment: typeof parsed.comment === 'string' ? parsed.comment : '',
      agreement: false,
    };
  } catch {
    return EMPTY_FORM;
  }
}

export default function OrderPage() {
  const [searchParams] = useSearchParams();
  const { cartItems, finalTotal, discount, promoCode } = useShop();

  const [products, setProducts] = useState([]);
  const [formValues, setFormValues] = useState(loadSavedDraft);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getProducts({ signal: controller.signal })
      .then((list) => setProducts(list))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const productParam = searchParams.get('product');
    const fromCart = searchParams.get('from') === 'cart';

    if (productParam) {
      setFormValues((prev) => ({
        ...prev,
        topic: 'product',
        productId: String(productParam),
      }));
    } else if (fromCart && cartItems.length > 0) {
      const summaryLines = cartItems.map(
        (item) => `${item.title} × ${item.quantity} (${formatPrice(item.price * item.quantity)})`
      );
      const promoText =
        discount > 0 ? ` Промокод ${promoCode}: −${formatPrice(discount)}.` : '';
      setFormValues((prev) => ({
        ...prev,
        topic: 'product',
        productId: String(cartItems[0].id),
        comment: `Состав корзины: ${summaryLines.join(', ')}. Итого: ${formatPrice(
          finalTotal
        )}.${promoText}`,
      }));
    }
  }, [searchParams, cartItems, finalTotal, discount, promoCode]);

  useEffect(() => {
    try {
      const { agreement, ...draftToSave } = formValues;
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draftToSave));
    } catch {
      // Игнорируем ошибку хранилища.
    }
  }, [formValues]);

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    const nextValue = type === 'checkbox' ? checked : value;

    setFormValues((prev) => ({ ...prev, [name]: nextValue }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
    setSubmitResult(null);
    setSubmitError('');
  }

  function handleClearForm() {
    setFormValues(EMPTY_FORM);
    setErrors({});
    setSubmitResult(null);
    setSubmitError('');
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Игнорируем ошибку хранилища.
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitResult(null);
    setSubmitError('');

    const validationErrors = validateOrderForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const selectedProduct = products.find((item) => String(item.id) === formValues.productId);

    try {
      setSubmitting(true);
      const response = await submitOrderRequest({
        name: formValues.name.trim(),
        email: formValues.email.trim(),
        phone: formValues.phone.trim(),
        topic: formValues.topic,
        productTitle: selectedProduct ? selectedProduct.title : '',
        comment: formValues.comment.trim(),
      });

      setSubmitResult(response);
      setFormValues(EMPTY_FORM);
      setErrors({});
      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {
        // Игнорируем ошибку хранилища.
      }
    } catch (err) {
      setSubmitError(err.message || 'Не удалось подготовить заявку.');
    } finally {
      setSubmitting(false);
    }
  }

  const errorCount = Object.keys(errors).length;

  return (
    <div className="container section">
      <nav className="breadcrumbs" aria-label="Путь по сайту">
        <ol>
          <li>
            <Link to="/">Главная</Link>
          </li>
          <li aria-current="page">Заявка</li>
        </ol>
      </nav>

      <div className="page-heading">
        <h1>Оформление заявки</h1>
        <p id="order-note">
          Управляемая React-форма с проверкой полей и сохранением черновика в localStorage. Поля со
          знаком * обязательны.
        </p>
      </div>

      <div className="form-panel">
        <form className="form-grid" onSubmit={handleSubmit} noValidate aria-describedby="order-note">
          <FormField
            id="order-name"
            name="name"
            label="Имя *"
            value={formValues.name}
            onChange={handleChange}
            error={errors.name}
            placeholder="Например, Савелий"
            autoComplete="given-name"
          />

          <FormField
            id="order-email"
            name="email"
            type="email"
            label="E-mail *"
            value={formValues.email}
            onChange={handleChange}
            error={errors.email}
            placeholder="student@example.ru"
            autoComplete="email"
          />

          <FormField
            id="order-phone"
            name="phone"
            type="tel"
            label="Телефон *"
            value={formValues.phone}
            onChange={handleChange}
            error={errors.phone}
            placeholder="+7 (900) 000-00-00"
            hint="Формат: +7 (900) 000-00-00 или 8 900 000-00-00"
            autoComplete="tel"
          />

          <FormField
            id="order-topic"
            name="topic"
            as="select"
            label="Тема заявки *"
            value={formValues.topic}
            onChange={handleChange}
            error={errors.topic}
          >
            <option value="">Выберите тему</option>
            <option value="product">Заказ товара</option>
            <option value="consultation">Консультация</option>
            <option value="delivery">Доставка</option>
          </FormField>

          <FormField
            id="order-product"
            name="productId"
            as="select"
            label="Выбранный товар"
            value={formValues.productId}
            onChange={handleChange}
            wide
          >
            <option value="">Выберите товар (необязательно)</option>
            {products.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.title} ({formatPrice(item.price)})
              </option>
            ))}
          </FormField>

          <FormField
            id="order-comment"
            name="comment"
            as="textarea"
            label="Комментарий"
            value={formValues.comment}
            onChange={handleChange}
            error={errors.comment}
            placeholder="Укажите пожелания к заказу или вопросы"
            wide
          />

          <div className="form-field form-field--wide">
            <label className="form-check" htmlFor="order-agreement">
              <input
                id="order-agreement"
                name="agreement"
                type="checkbox"
                checked={formValues.agreement}
                onChange={handleChange}
              />
              <span>Подтверждаю, что использую тестовые данные и согласен с их обработкой *</span>
            </label>
            {errors.agreement && (
              <p className="field-error" role="alert">
                {errors.agreement}
              </p>
            )}
          </div>

          <div className="form-actions form-field--wide">
            <button className="button" type="submit" disabled={submitting}>
              {submitting ? 'Подготовка заявки...' : 'Отправить заявку'}
            </button>
            <button
              className="button button--secondary"
              type="button"
              onClick={handleClearForm}
              disabled={submitting}
            >
              Очистить форму
            </button>
          </div>

          {errorCount > 0 && (
            <div className="form-status-box form-status--error form-field--wide" role="status">
              <p>Проверьте заполнение формы: найдено ошибок — {errorCount}.</p>
            </div>
          )}

          {submitError && (
            <div className="form-status-box form-status--error form-field--wide" role="status">
              <p>{submitError}</p>
            </div>
          )}

          {submitResult && (
            <div className="form-status-box form-status--success form-field--wide" role="status">
              <strong>Заявка №{submitResult.orderNumber} успешно подготовлена.</strong>
              <p>
                {submitResult.name}, подтверждение сформировано для {submitResult.email} (учебная
                имитация без отправки на сервер).
              </p>
              {submitResult.productTitle && <p>Выбранный товар: {submitResult.productTitle}.</p>}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
