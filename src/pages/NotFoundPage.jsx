import { Link, useLocation } from 'react-router-dom';

export default function NotFoundPage() {
  const location = useLocation();

  return (
    <div className="container section">
      <section className="not-found-box">
        <p className="not-found-box__code">404</p>
        <h1>Страница не найдена</h1>
        <p>
          Маршрут <code>{location.pathname}</code> не существует в приложении ShopProject.
        </p>
        <div className="form-actions">
          <Link className="button" to="/">
            На главную
          </Link>
          <Link className="button button--secondary" to="/catalog">
            Перейти в каталог
          </Link>
        </div>
      </section>
    </div>
  );
}
