export default function ProductSkeleton({ count = 6 }) {
  const placeholders = Array.from({ length: count }, (_, idx) => idx);

  return (
    <div className="product-grid" aria-busy="true" aria-label="Загрузка каталога">
      {placeholders.map((item) => (
        <div key={item} className="product-card skeleton-card">
          <div className="skeleton-box skeleton-box--media" />
          <div className="product-card__content">
            <div className="skeleton-box skeleton-box--sm" />
            <div className="skeleton-box skeleton-box--title" />
            <div className="skeleton-box skeleton-box--text" />
            <div className="skeleton-box skeleton-box--price" />
          </div>
        </div>
      ))}
    </div>
  );
}
