import { useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from '../components/FormField';
import { validateContactForm } from '../utils/formValidation';

const INITIAL_CONTACT = {
  name: '',
  email: '',
  message: '',
};

export default function ContactsPage() {
  const [values, setValues] = useState(INITIAL_CONTACT);
  const [errors, setErrors] = useState({});
  const [successText, setSuccessText] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
    setSuccessText('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateContactForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSuccessText('');
      return;
    }

    const sender = values.name.trim();
    setValues(INITIAL_CONTACT);
    setErrors({});
    setSuccessText(
      `Спасибо, ${sender}! Сообщение проверено (учебная имитация без отправки на сервер).`
    );
  }

  return (
    <div className="container section">
      <nav className="breadcrumbs" aria-label="Путь по сайту">
        <ol>
          <li>
            <Link to="/">Главная</Link>
          </li>
          <li aria-current="page">Контакты</li>
        </ol>
      </nav>

      <div className="page-heading">
        <h1>Контакты</h1>
        <p>Контактные данные приведены для учебного примера.</p>
      </div>

      <div className="contact-grid">
        <section className="contact-box">
          <h2>Связаться с нами</h2>
          <address>
            <p>
              E-mail: <a href="mailto:study@example.ru">study@example.ru</a>
            </p>
            <p>
              Телефон: <a href="tel:+79000000000">+7 900 000-00-00</a>
            </p>
          </address>
        </section>
        <section className="contact-box">
          <h2>Режим работы</h2>
          <p>
            Пн–Пт: 10:00–19:00
            <br />
            Сб–Вс: выходной
          </p>
        </section>
      </div>

      <section className="feedback" aria-labelledby="feedback-title">
        <h2 id="feedback-title">Обратная связь</h2>
        <p>Проверьте форму на тестовых данных. Поля со знаком * обязательны.</p>
        <div className="form-panel">
          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            <FormField
              id="contact-name"
              name="name"
              label="Имя *"
              value={values.name}
              onChange={handleChange}
              error={errors.name}
              placeholder="Например, Савелий"
            />
            <FormField
              id="contact-email"
              name="email"
              type="email"
              label="E-mail *"
              value={values.email}
              onChange={handleChange}
              error={errors.email}
              placeholder="student@example.ru"
            />
            <FormField
              id="contact-message"
              name="message"
              as="textarea"
              label="Сообщение *"
              value={values.message}
              onChange={handleChange}
              error={errors.message}
              placeholder="Минимум 10 символов"
              wide
            />
            <div className="form-actions form-field--wide">
              <button className="button" type="submit">
                Отправить сообщение
              </button>
            </div>
            {successText && (
              <div className="form-status-box form-status--success form-field--wide" role="status">
                <p>{successText}</p>
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
