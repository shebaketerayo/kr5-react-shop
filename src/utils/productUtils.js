export const PRODUCT_CATEGORIES = [
  { slug: 'keyboard', label: 'Клавиатуры', description: 'Механические и низкопрофильные клавиатуры для работы и учёбы.' },
  { slug: 'mouse', label: 'Мыши', description: 'Беспроводные, эргономичные и проводные мыши.' },
  { slug: 'mat', label: 'Коврики', description: 'Большие тканевые и фетровые коврики для рабочего стола.' },
  { slug: 'accessory', label: 'Аксессуары', description: 'Подставки для ноутбуков, USB-C хабы и дополнения.' },
];

export const PROMO_CODES = {
  STUDY10: {
    type: 'percent',
    value: 10,
    minTotal: 0,
    description: 'Скидка 10% на весь заказ',
  },
  DESK500: {
    type: 'fixed',
    value: 500,
    minTotal: 3000,
    description: 'Скидка 500 ₽ при заказе от 3 000 ₽',
  },
};

export function getCategoryLabel(category) {
  const found = PRODUCT_CATEGORIES.find((item) => item.slug === category);
  return found ? found.label : category;
}

export function getCategoryInfo(slug) {
  return PRODUCT_CATEGORIES.find((item) => item.slug === slug) || null;
}

export function formatPrice(price) {
  return `${Number(price).toLocaleString('ru-RU')} ₽`;
}

export function filterAndSortProducts(
  products,
  { search = '', category = '', maxPrice = '', onlyAvailable = false, sortBy = 'default' }
) {
  const query = search.trim().toLowerCase();
  const limit = maxPrice ? Number(maxPrice) : null;

  const filtered = products.filter((item) => {
    const matchesSearch = !query || item.title.toLowerCase().includes(query);
    const matchesCategory = !category || item.category === category;
    const matchesPrice = limit === null || item.price <= limit;
    const matchesAvailable = !onlyAvailable || item.isAvailable;
    return matchesSearch && matchesCategory && matchesPrice && matchesAvailable;
  });

  const copy = [...filtered];

  if (sortBy === 'price-asc') {
    return copy.sort((a, b) => a.price - b.price);
  }
  if (sortBy === 'price-desc') {
    return copy.sort((a, b) => b.price - a.price);
  }
  if (sortBy === 'title-asc') {
    return copy.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  }
  if (sortBy === 'title-desc') {
    return copy.sort((a, b) => b.title.localeCompare(a.title, 'ru'));
  }

  return copy;
}

export function calculatePromoDiscount(subtotal, promoCode) {
  const promo = PROMO_CODES[promoCode];
  if (!promo || subtotal === 0) {
    return { discount: 0, valid: false, reason: '' };
  }
  if (subtotal < promo.minTotal) {
    return {
      discount: 0,
      valid: false,
      reason: `Промокод ${promoCode} действует при заказе от ${formatPrice(promo.minTotal)}.`,
    };
  }
  if (promo.type === 'percent') {
    return {
      discount: Math.round((subtotal * promo.value) / 100),
      valid: true,
      reason: promo.description,
    };
  }
  return {
    discount: Math.min(promo.value, subtotal),
    valid: true,
    reason: promo.description,
  };
}
