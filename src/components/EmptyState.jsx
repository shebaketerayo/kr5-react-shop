export default function EmptyState({ title, description, action }) {
  return (
    <section className="info-block empty-state">
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </section>
  );
}
