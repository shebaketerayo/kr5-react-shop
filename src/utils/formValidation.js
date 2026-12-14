const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^(?:\+7|8)[\s-]?(?:\(\d{3}\)|\d{3})[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/;
const NAME_PATTERN = /^[А-Яа-яЁёA-Za-z\s-]{2,60}$/;

export function validateOrderForm(values) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();
  const comment = values.comment.trim();

  if (!name) {
    errors.name = 'Введите имя.';
  } else if (name.length < 2) {
    errors.name = 'Имя должно содержать не менее 2 символов.';
  } else if (!NAME_PATTERN.test(name)) {
    errors.name = 'Имя должно содержать только буквы, пробел или дефис.';
  }

  if (!email) {
    errors.email = 'Введите e-mail.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Введите корректный e-mail, например student@example.ru.';
  }

  if (!phone) {
    errors.phone = 'Введите номер телефона.';
  } else if (!PHONE_PATTERN.test(phone)) {
    errors.phone = 'Введите телефон в формате +7 (900) 000-00-00 или 8 900 000-00-00.';
  }

  if (!values.topic) {
    errors.topic = 'Выберите тему заявки.';
  }

  if (comment.length > 500) {
    errors.comment = 'Комментарий не должен превышать 500 символов.';
  }

  if (!values.agreement) {
    errors.agreement = 'Подтвердите согласие на обработку тестовых данных.';
  }

  return errors;
}

export function validateContactForm(values) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (!name) {
    errors.name = 'Введите имя.';
  } else if (name.length < 2) {
    errors.name = 'Имя должно содержать не менее 2 символов.';
  }

  if (!email) {
    errors.email = 'Введите e-mail.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Введите корректный e-mail.';
  }

  if (!message) {
    errors.message = 'Введите текст сообщения.';
  } else if (message.length < 10) {
    errors.message = 'Сообщение должно быть не короче 10 символов.';
  }

  return errors;
}
