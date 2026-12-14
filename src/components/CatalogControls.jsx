import { PRODUCT_CATEGORIES } from '../utils/productUtils';

export default function CatalogControls({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  maxPrice,
  onMaxPriceChange,
  sortBy,
  onSortChange,
  onlyAvailable,
  onOnlyAvailableChange,
  onReset,
  hideCategoryFilter = false,
}) {
  return (
    <aside className="catalog-filter" aria-label="Поиск и фильтрация каталога">
      <h2 className="catalog-filter__title">Поиск и фильтры</h2>
      <div className="filter-controls">
        <div className="form-field">
          <label htmlFor="catalog-search">Поиск по названию</label>
          <input
            id="catalog-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Например, Keyra или мышь"
          />
        </div>

        {!hideCategoryFilter && (
          <div className="form-field">
            <label htmlFor="filter-category">Категория</label>
            <select
              className="form-select"
              id="filter-category"
              value={category}
              onChange={(event) => onCategoryChange(event.target.value)}
            >
              <option value="">Все категории</option>
              {PRODUCT_CATEGORIES.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="form-field">
          <label htmlFor="filter-price">Максимальная цена</label>
          <select
            className="form-select"
            id="filter-price"
            value={maxPrice}
            onChange={(event) => onMaxPriceChange(event.target.value)}
          >
            <option value="">Любая цена</option>
            <option value="2000">До 2 000 ₽</option>
            <option value="3500">До 3 500 ₽</option>
            <option value="5000">До 5 000 ₽</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="catalog-sort">Сортировка</label>
          <select
            className="form-select"
            id="catalog-sort"
            value={sortBy}
            onChange={(event) => onSortChange(event.target.value)}
          >
            <option value="default">По умолчанию</option>
            <option value="price-asc">По цене: сначала дешевле</option>
            <option value="price-desc">По цене: сначала дороже</option>
            <option value="title-asc">По названию: А–Я</option>
            <option value="title-desc">По названию: Я–А</option>
          </select>
        </div>

        <label className="form-check filter-check" htmlFor="filter-available">
          <input
            id="filter-available"
            type="checkbox"
            checked={onlyAvailable}
            onChange={(event) => onOnlyAvailableChange(event.target.checked)}
          />
          <span>Только в наличии</span>
        </label>

        <button className="button button--secondary" type="button" onClick={onReset}>
          Сбросить фильтры
        </button>
      </div>
    </aside>
  );
}
