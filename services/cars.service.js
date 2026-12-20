import { randomUUID } from 'node:crypto'
import * as repo from '../repositories/cars.repository.js'
import { notFound, badRequest, conflict } from '../errors/HttpError.js'

const SORT_FIELDS = ['year', 'pricePerDay', 'brand']
const DEFAULT_LIMIT = 10
const MAX_LIMIT = 50
const QUERY_PARAMS = ['category', 'brand', 'search', 'sort', 'order', 'page', 'limit']

function checkQueryIsText(query) {
  for (const name of QUERY_PARAMS) {
    const value = query[name]
    if (value !== undefined && (typeof value !== 'string' || value.trim() === '')) {
      throw badRequest(`Query parameter "${name}" must be a single non-empty value`)
    }
  }
}

function parsePositiveInt(value, name, defaultValue) {
  if (value === undefined) return defaultValue
  const number = Number(value)
  if (!Number.isInteger(number) || number < 1) {
    throw badRequest(`Query parameter "${name}" must be a positive integer`)
  }
  return number
}

function pickCarFields(data) {
  return {
    brand: data.brand.trim(),
    model: data.model.trim(),
    year: data.year,
    category: data.category,
    pricePerDay: data.pricePerDay,
    available: data.available,
    features: data.features ?? []
  }
}

export async function getCars(query) {
  checkQueryIsText(query)
  const { category, brand, search, sort, order = 'asc' } = query
  const page = parsePositiveInt(query.page, 'page', 1)
  const limit = parsePositiveInt(query.limit, 'limit', DEFAULT_LIMIT)

  if (limit > MAX_LIMIT) {
    throw badRequest(`Query parameter "limit" must not exceed ${MAX_LIMIT}`)
  }
  if (sort !== undefined && !SORT_FIELDS.includes(sort)) {
    throw badRequest(`Query parameter "sort" must be one of: ${SORT_FIELDS.join(', ')}`)
  }
  if (order !== 'asc' && order !== 'desc') {
    throw badRequest('Query parameter "order" must be "asc" or "desc"')
  }

  let cars = await repo.findAll()

  if (category) {
    cars = cars.filter((car) => car.category.toLowerCase() === category.toLowerCase())
  }
  if (brand) {
    cars = cars.filter((car) => car.brand.toLowerCase() === brand.toLowerCase())
  }
  if (search) {
    const text = search.toLowerCase()
    cars = cars.filter((car) => `${car.brand} ${car.model}`.toLowerCase().includes(text))
  }

  if (sort) {
    const direction = order === 'desc' ? -1 : 1
    cars.sort((a, b) => {
      if (a[sort] < b[sort]) return -1 * direction
      if (a[sort] > b[sort]) return 1 * direction
      return 0
    })
  }

  const totalItems = cars.length
  const totalPages = Math.ceil(totalItems / limit)
  const start = (page - 1) * limit
  const data = cars.slice(start, start + limit)

  return { data, pagination: { page, limit, totalItems, totalPages } }
}

export async function getCarById(id) {
  const car = await repo.findById(id)
  if (!car) {
    throw notFound(`Car with ID ${id} does not exist`)
  }
  return car
}

export async function createCar(data) {
  const newCar = {
    id: randomUUID(),
    ...pickCarFields(data),
    addedAt: new Date().toISOString().slice(0, 10)
  }
  return repo.insert(newCar)
}

export async function replaceCar(id, data) {
  const existing = await getCarById(id)
  const updated = {
    id: existing.id,
    ...pickCarFields(data),
    addedAt: existing.addedAt
  }
  return repo.replace(id, updated)
}

export async function updateCar(id, changes) {
  const existing = await getCarById(id)
  const merged = { ...existing, ...changes }
  const updated = {
    id: existing.id,
    ...pickCarFields(merged),
    addedAt: existing.addedAt
  }
  return repo.replace(id, updated)
}

export async function deleteCar(id) {
  const existing = await getCarById(id)
  if (!existing.available) {
    throw conflict(`Car with ID ${id} is currently rented and cannot be deleted`)
  }
  await repo.remove(id)
}

export async function getStats() {
  const cars = await repo.findAll()
  const total = cars.length
  const available = cars.filter((car) => car.available).length
  const totalPrice = cars.reduce((sum, car) => sum + car.pricePerDay, 0)

  const byCategory = {}
  for (const car of cars) {
    byCategory[car.category] = (byCategory[car.category] ?? 0) + 1
  }

  return {
    total,
    available,
    rented: total - available,
    averagePricePerDay: total === 0 ? 0 : Math.round(totalPrice / total),
    byCategory
  }
}
