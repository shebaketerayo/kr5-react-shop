const API_URL = import.meta.env.VITE_API_URL || '';

function resolveAssetUrl(path) {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = String(path || '').replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}

export function getImageUrl(relativePath) {
  if (!relativePath) return '';
  if (/^https?:\/\//i.test(relativePath)) return relativePath;
  return resolveAssetUrl(relativePath);
}

/**
 * Загружает список товаров из локального mock-JSON или будущего backend API.
 */
export async function getProducts(options = {}) {
  const { signal, simulateError = false } = options;

  if (simulateError) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    throw new Error('Не удалось загрузить каталог товаров (учебная имитация ошибки сети).');
  }

  const endpoint = API_URL ? `${API_URL}/products` : resolveAssetUrl('products.json');
  const response = await fetch(endpoint, { signal });

  if (!response.ok) {
    throw new Error(`Ошибка загрузки данных: HTTP ${response.status}`);
  }

  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('Некорректный формат данных каталога.');
  }

  return data;
}

/**
 * Получает один товар по идентификатору маршрута.
 * Возвращает null, если товар с таким id не найден.
 */
export async function getProductById(productId, options = {}) {
  const numericId = Number(productId);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  if (API_URL) {
    const response = await fetch(`${API_URL}/products/${numericId}`, {
      signal: options.signal,
    });
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`Ошибка загрузки товара: HTTP ${response.status}`);
    }
    return response.json();
  }

  const list = await getProducts(options);
  return list.find((item) => item.id === numericId) || null;
}

/**
 * Имитация отправки заявки (готово к замене на POST /api/orders).
 */
export async function submitOrderRequest(payload) {
  if (API_URL) {
    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(`Не удалось отправить заявку: HTTP ${response.status}`);
    }
    return response.json();
  }

  await new Promise((resolve) => setTimeout(resolve, 350));
  return {
    orderNumber: String(Math.floor(1000 + Math.random() * 9000)),
    createdAt: new Date().toISOString(),
    ...payload,
  };
}
