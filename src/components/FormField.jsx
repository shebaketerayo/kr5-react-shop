export default function FormField({
  id,
  name,
  label,
  type = 'text',
  as = 'input',
  value,
  onChange,
  error = '',
  hint = '',
  placeholder = '',
  autoComplete,
  rows = 4,
  wide = false,
  children,
}) {
  const fieldClass = wide ? 'form-field form-field--wide' : 'form-field';
  const inputClass = [
    as === 'select' ? 'form-select' : '',
    error ? 'is-invalid' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={fieldClass}>
      <label htmlFor={id}>{label}</label>
      {as === 'textarea' ? (
        <textarea
          id={id}
          name={name}
          rows={rows}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={inputClass}
          aria-invalid={Boolean(error)}
        />
      ) : as === 'select' ? (
        <select
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          className={inputClass}
          aria-invalid={Boolean(error)}
        >
          {children}
        </select>
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={inputClass}
          aria-invalid={Boolean(error)}
        />
      )}
      {hint && <p className="form-hint">{hint}</p>}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
