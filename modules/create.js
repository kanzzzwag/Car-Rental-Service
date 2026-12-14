import { randomUUID } from 'node:crypto'
import { sendJson, sendError } from './utils.js'
import { create } from './storage.js'

const CATEGORIES = ['Economy', 'Sedan', 'SUV', 'Minivan', 'Luxury', 'Electric']

// Читает тело запроса из потока (stream) по кусочкам
async function readBody(req) {
  let body = ''
  for await (const chunk of req) {
    body += chunk
  }
  return body
}

// Проверяет данные. Возвращает текст ошибки или null, если всё ок
function validateCar(data) {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return 'Body must be a JSON object'
  }

  const { brand, model, year, category, pricePerDay, available, features } = data
  const currentYear = new Date().getFullYear()

  if (typeof brand !== 'string' || brand.trim() === '') {
    return 'Field "brand" is required and must be a non-empty string'
  }
  if (typeof model !== 'string' || model.trim() === '') {
    return 'Field "model" is required and must be a non-empty string'
  }
  if (!Number.isInteger(year) || year < 1950 || year > currentYear + 1) {
    return `Field "year" must be a whole number between 1950 and ${currentYear + 1}`
  }
  if (!CATEGORIES.includes(category)) {
    return `Field "category" must be one of: ${CATEGORIES.join(', ')}`
  }
  if (typeof pricePerDay !== 'number' || pricePerDay <= 0) {
    return 'Field "pricePerDay" must be a number greater than 0'
  }
  if (typeof available !== 'boolean') {
    return 'Field "available" must be true or false'
  }
  if (features !== undefined) {
    if (!Array.isArray(features) || !features.every((f) => typeof f === 'string')) {
      return 'Field "features" must be an array of strings'
    }
  }
  return null
}

// Обработчик POST /api/cars
export async function createCar(req, res) {
  const body = await readBody(req)

  // 1. Это вообще JSON?
  let data
  try {
    data = JSON.parse(body)
  } catch {
    return sendError(res, 400, 'Invalid JSON in request body')
  }

  // 2. Данные правильные?
  const error = validateCar(data)
  if (error) {
    return sendError(res, 400, error)
  }

  // 3. id создаёт сервер, а не клиент
  const newCar = {
    id: randomUUID(),
    brand: data.brand.trim(),
    model: data.model.trim(),
    year: data.year,
    category: data.category,
    pricePerDay: data.pricePerDay,
    available: data.available,
    features: data.features || [],
    addedAt: new Date().toISOString().slice(0, 10)
  }

  // 4. Сохраняем и отвечаем 201
  await create(newCar)
  return sendJson(res, 201, newCar)
}
