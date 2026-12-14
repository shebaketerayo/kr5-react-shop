import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { calculatePromoDiscount, formatPrice, PROMO_CODES } from '../utils/productUtils';

const STORAGE_KEYS = {
  cart: 'kr5_shop_cart',
  promo: 'kr5_shop_promo',
  favorites: 'kr5_shop_favorites',
  theme: 'kr5_shop_theme',
};

const ShopContext = createContext(null);

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function readString(key, fallback) {
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

export function ShopProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    const saved = readJson(STORAGE_KEYS.cart, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [promoCode, setPromoCode] = useState(() => readString(STORAGE_KEYS.promo, ''));
  const [favoriteIds, setFavoriteIds] = useState(() => {
    const saved = readJson(STORAGE_KEYS.favorites, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [theme, setTheme] = useState(() => readString(STORAGE_KEYS.theme, 'light'));
  const [notice, setNotice] = useState('');
  const noticeTimerRef = useRef(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cartItems));
    } catch {
      // Игнорируем недоступность localStorage.
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      if (promoCode) {
        window.localStorage.setItem(STORAGE_KEYS.promo, promoCode);
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.promo);
      }
    } catch {
      // Игнорируем недоступность localStorage.
    }
  }, [promoCode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
    } catch {
      // Игнорируем недоступность localStorage.
    }
  }, [favoriteIds]);

  useEffect(() => {
    document.documentElement.classList.toggle('theme-dark', theme === 'dark');
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Игнорируем недоступность localStorage.
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  function showNotice(text) {
    setNotice(text);
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice('');
    }, 3000);
  }

  function addToCart(product) {
    if (!product || !product.isAvailable) return;
    setCartItems((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          title: product.title,
          category: product.category,
          price: product.price,
          image: product.image,
          quantity: 1,
        },
      ];
    });
    showNotice(`Товар «${product.title}» добавлен в корзину.`);
  }

  function updateQuantity(productId, delta) {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(productId) {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
    showNotice('Товар удалён из корзины.');
  }

  function clearCart() {
    setCartItems([]);
    setPromoCode('');
    showNotice('Корзина очищена.');
  }

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );

  const promoCalculation = useMemo(
    () => calculatePromoDiscount(subtotal, promoCode),
    [subtotal, promoCode]
  );

  const finalTotal = Math.max(0, subtotal - promoCalculation.discount);

  function applyPromo(rawCode) {
    const normalized = String(rawCode || '').trim().toUpperCase();
    if (!normalized) {
      setPromoCode('');
      return { ok: false, message: 'Введите промокод: STUDY10 или DESK500.' };
    }
    const promo = PROMO_CODES[normalized];
    if (!promo) {
      return { ok: false, message: `Промокод «${normalized}» не найден. Доступны STUDY10 и DESK500.` };
    }
    if (subtotal < promo.minTotal) {
      return {
        ok: false,
        message: `Промокод ${normalized} действует при заказе от ${formatPrice(promo.minTotal)}.`,
      };
    }
    setPromoCode(normalized);
    return { ok: true, message: `Применён промокод ${normalized}: ${promo.description}.` };
  }

  function clearPromo() {
    setPromoCode('');
  }

  function isFavorite(productId) {
    return favoriteIds.includes(productId);
  }

  function toggleFavorite(product) {
    if (!product) return;
    setFavoriteIds((prev) => {
      const exists = prev.includes(product.id);
      showNotice(
        exists
          ? `Товар «${product.title}» убран из избранного.`
          : `Товар «${product.title}» добавлен в избранное.`
      );
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
    });
  }

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  const value = {
    cartItems,
    cartCount,
    subtotal,
    promoCode,
    discount: promoCalculation.discount,
    promoValid: promoCalculation.valid,
    promoReason: promoCalculation.reason,
    finalTotal,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyPromo,
    clearPromo,
    favoriteIds,
    favoritesCount: favoriteIds.length,
    isFavorite,
    toggleFavorite,
    theme,
    toggleTheme,
    notice,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error('useShop должен вызываться внутри ShopProvider');
  }
  return ctx;
}
