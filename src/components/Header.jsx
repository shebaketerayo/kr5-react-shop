import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useShop } from '../context/ShopContext';

function getNavLinkClass({ isActive }) {
  return isActive ? 'site-nav__link is-active' : 'site-nav__link';
}

export default function Header() {
  const { cartCount, favoritesCount, theme, toggleTheme } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link className="site-header__logo" to="/">
          <span className="brand-mark" aria-hidden="true">
            S
          </span>
          ShopProject
        </Link>

        <div className="site-header__controls">
          <button
            className="theme-toggle"
            type="button"
            aria-pressed={theme === 'dark'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          </button>
          <button
            className="nav-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="nav-toggle__icon" aria-hidden="true" />
            Меню
          </button>
        </div>

        <nav
          className={menuOpen ? 'site-nav is-open' : 'site-nav'}
          id="site-nav"
          aria-label="Основная навигация"
        >
          <ul className="site-nav__list">
            <li>
              <NavLink className={getNavLinkClass} to="/" end>
                Главная
              </NavLink>
            </li>
            <li>
              <NavLink className={getNavLinkClass} to="/catalog">
                Каталог
              </NavLink>
            </li>
            <li>
              <NavLink className={getNavLinkClass} to="/favorites">
                Избранное
                {favoritesCount > 0 && <span className="nav-badge">{favoritesCount}</span>}
              </NavLink>
            </li>
            <li>
              <NavLink className={getNavLinkClass} to="/cart">
                Корзина
                {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
              </NavLink>
            </li>
            <li>
              <NavLink className={getNavLinkClass} to="/order">
                Заявка
              </NavLink>
            </li>
            <li>
              <NavLink className={getNavLinkClass} to="/contacts">
                Контакты
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
