const FIELD_MESSAGES = {
  username: {
    required: 'Введите имя пользователя',
    blank: 'Введите имя пользователя',
    'A user with that username already exists.': 'Это имя пользователя уже занято',
    'This field may not be blank.': 'Обязательное поле',
    'Ensure this field has no more than 150 characters.': 'Слишком длинное имя (максимум 150 символов)',
  },
  email: {
    invalid: 'Некорректный email',
    'Enter a valid email address.': 'Введите корректный email',
  },
  password: {
    required: 'Введите пароль',
    'This field is required.': 'Введите пароль',
    'Ensure this field has at least 6 characters.': 'Пароль должен быть не короче 6 символов',
    'This password is too common.': 'Пароль слишком простой, придумайте другой',
    'This password is too short.': 'Пароль должен быть не короче 6 символов',
    'The password is too similar to the username.': 'Пароль слишком похож на имя пользователя',
  },
  password2: {
    'Пароли не совпадают': 'Пароли не совпадают',
    'This field is required.': 'Повторите пароль',
  },
  phone: {},
  address: {},
}

const GENERIC = 'Проверьте введённые данные'

function translateMessage(field, msg) {
  const fieldMap = FIELD_MESSAGES[field] || {}
  if (fieldMap[msg]) return fieldMap[msg]
  const lower = msg.toLowerCase()
  if (lower.includes('already exists')) return 'Уже занято'
  if (lower.includes('required') || lower.includes('blank')) return 'Обязательное поле'
  if (lower.includes('valid email')) return 'Введите корректный email'
  if (lower.includes('at least')) return 'Значение слишком короткое'
  return msg
}

// Преобразует ответ DRF ({field: [msgs]} или {detail: msg}) в {field: 'русский текст'}
export function extractFieldErrors(data) {
  const errors = {}
  if (!data || typeof data !== 'object') return errors
  for (const [field, value] of Object.entries(data)) {
    const messages = Array.isArray(value) ? value : [value]
    errors[field] = messages.map((m) => translateMessage(field, String(m))).join('; ')
  }
  return errors
}

export function extractErrorMessage(err, fallback = 'Произошла ошибка. Попробуйте ещё раз.') {
  const data = err.response?.data
  if (data?.detail) return data.detail
  const fieldErrors = extractFieldErrors(data)
  const first = Object.values(fieldErrors)[0]
  return first || fallback
}
