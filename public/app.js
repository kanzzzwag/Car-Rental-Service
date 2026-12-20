const API = '/api/cars'

// ---------- Page elements ----------
const carsBox = document.getElementById('cars')
const countText = document.getElementById('count')
const filter = document.getElementById('filter')
const searchInput = document.getElementById('search')
const sortSelect = document.getElementById('sort')
const orderSelect = document.getElementById('order')
const limitSelect = document.getElementById('limit')
const resetButton = document.getElementById('reset')
const pager = document.getElementById('pager')
const prevButton = document.getElementById('prev')
const nextButton = document.getElementById('next')
const pageInfo = document.getElementById('page-info')

const form = document.getElementById('car-form')
const formTitle = document.getElementById('form-title')
const submitButton = document.getElementById('submit-btn')
const cancelEditButton = document.getElementById('cancel-edit')
const formError = document.getElementById('form-error')
const formSuccess = document.getElementById('form-success')

const detailsDialog = document.getElementById('details-dialog')
const detailsTitle = document.getElementById('details-title')
const detailsList = document.getElementById('details-list')
const detailsEditButton = document.getElementById('details-edit')
const confirmDialog = document.getElementById('confirm-dialog')
const confirmText = document.getElementById('confirm-text')
const toast = document.getElementById('toast')

// ---------- State ----------
// Everything the list depends on. It is turned into query parameters for the API.
const query = { search: '', category: '', sort: '', order: 'asc', page: 1, limit: 9 }

let carsOnPage = [] // cars currently shown, to find a car by id without a new request
let editingId = null // id of the car being edited, null when adding a new one
let highlightId = null // car to highlight after create or edit
let searchTimer = null
let toastTimer = null

// ---------- Helpers ----------
// Creates an element. Text always goes through textContent, so user input is never parsed as HTML.
function el(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function formatPrice(value) {
  return `${Number(value).toLocaleString('ru-RU')} ₸`
}

// One place for every request: sends JSON, reads JSON, turns API errors into exceptions.
async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json' }
  })

  if (response.status === 204) return null

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed with status ${response.status}`)
    error.status = response.status
    error.details = data?.details || []
    throw error
  }
  return data
}

function showToast(message, type = 'ok') {
  toast.textContent = message
  toast.className = `toast toast-${type}`
  toast.hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.hidden = true
  }, 3500)
}

// ---------- Statistics ----------
async function loadStats() {
  try {
    const stats = await request(`${API}/stats`)
    document.getElementById('stat-total').textContent = stats.total
    document.getElementById('stat-available').textContent = stats.available
    document.getElementById('stat-rented').textContent = stats.rented
    document.getElementById('stat-price').textContent = formatPrice(stats.averagePricePerDay)
  } catch {
    document.getElementById('stat-total').textContent = '?'
  }
}

// ---------- List: loading, empty, error, data ----------
function buildQueryString() {
  const params = new URLSearchParams({ page: query.page, limit: query.limit })
  if (query.search) params.set('search', query.search)
  if (query.category) params.set('category', query.category)
  if (query.sort) {
    params.set('sort', query.sort)
    params.set('order', query.order)
  }
  return params.toString()
}

async function loadCars() {
  carsBox.setAttribute('aria-busy', 'true')
  carsBox.classList.add('is-loading')
  if (carsOnPage.length === 0) {
    carsBox.replaceChildren(el('p', 'empty', 'Loading cars…'))
  }
  countText.textContent = 'Loading…'

  try {
    const result = await request(`${API}?${buildQueryString()}`)
    const { page, totalPages } = result.pagination

    // After a delete the current page can become empty: step back to the last page.
    if (result.data.length === 0 && page > 1 && totalPages > 0) {
      query.page = totalPages
      return loadCars()
    }

    carsOnPage = result.data
    renderCars(result.data)
    renderPagination(result.pagination)
  } catch (error) {
    carsOnPage = []
    renderListError(error.message)
  } finally {
    carsBox.setAttribute('aria-busy', 'false')
    carsBox.classList.remove('is-loading')
  }
}

function renderListError(message) {
  countText.textContent = ''
  pager.hidden = true
  const box = el('div', 'empty empty-error')
  box.append(el('p', '', `Could not load cars: ${message}`))
  const retry = el('button', 'btn-small', 'Retry')
  retry.type = 'button'
  retry.addEventListener('click', loadCars)
  box.append(retry)
  carsBox.replaceChildren(box)
}

function renderCars(cars) {
  if (cars.length === 0) {
    const box = el('div', 'empty')
    box.append(el('p', '', 'No cars match these filters.'))
    const clear = el('button', 'btn-small', 'Clear filters')
    clear.type = 'button'
    clear.addEventListener('click', resetFilters)
    box.append(clear)
    carsBox.replaceChildren(box)
    return
  }
  carsBox.replaceChildren(...cars.map(renderCar))
}

function renderCar(car) {
  const bay = el('article', 'bay')
  if (!car.available) bay.classList.add('is-rented')
  if (car.id === highlightId) bay.classList.add('is-new')

  const plate = el('div', 'plate')
  plate.append(el('span', 'plate-flag', 'KZ'), el('span', 'plate-text', car.brand))

  const price = el('p', 'bay-price', formatPrice(car.pricePerDay))
  price.append(el('small', '', ' per day'))

  const features = el('ul', 'bay-features')
  for (const feature of car.features || []) {
    features.append(el('li', '', feature))
  }

  const actions = el('div', 'bay-actions')
  actions.append(
    actionButton('Details', 'details', car.id),
    actionButton('Edit', 'edit', car.id),
    actionButton(car.available ? 'Rent' : 'Return', 'toggle', car.id),
    actionButton('Delete', 'delete', car.id, 'btn-danger')
  )

  bay.append(
    plate,
    el('h3', 'bay-model', car.model),
    el('p', 'bay-meta', `${car.category}, ${car.year}`),
    price,
    features,
    el('p', 'bay-status', car.available ? 'Free' : 'Rented'),
    actions
  )
  return bay
}

function actionButton(label, action, id, extraClass = '') {
  const button = el('button', `btn-action ${extraClass}`.trim(), label)
  button.type = 'button'
  button.dataset.action = action
  button.dataset.id = id
  return button
}

function renderPagination({ page, totalPages, totalItems }) {
  countText.textContent = totalItems === 1 ? '1 car found' : `${totalItems} cars found`
  pager.hidden = totalPages <= 1
  pageInfo.textContent = `Page ${page} of ${totalPages}`
  prevButton.disabled = page <= 1
  nextButton.disabled = page >= totalPages
}

// ---------- Card buttons (one listener for all cards) ----------
carsBox.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]')
  if (!button) return
  const car = carsOnPage.find((item) => item.id === button.dataset.id)
  if (!car) return

  if (button.dataset.action === 'details') showDetails(car.id)
  if (button.dataset.action === 'edit') startEdit(car)
  if (button.dataset.action === 'toggle') toggleAvailability(car, button)
  if (button.dataset.action === 'delete') deleteCar(car)
})

// GET /api/cars/:id
async function showDetails(id) {
  try {
    const car = await request(`${API}/${encodeURIComponent(id)}`)
    detailsTitle.textContent = `${car.brand} ${car.model}`

    const rows = [
      ['ID', car.id],
      ['Brand', car.brand],
      ['Model', car.model],
      ['Year', car.year],
      ['Category', car.category],
      ['Price per day', formatPrice(car.pricePerDay)],
      ['Status', car.available ? 'Free' : 'Rented'],
      ['Features', car.features?.length ? car.features.join(', ') : '—'],
      ['Added', car.addedAt]
    ]
    detailsList.replaceChildren(
      ...rows.flatMap(([term, value]) => [el('dt', '', term), el('dd', '', String(value))])
    )
    detailsEditButton.onclick = () => {
      detailsDialog.close()
      startEdit(car)
    }
    detailsDialog.showModal()
  } catch (error) {
    showToast(error.message, 'error')
  }
}

// PATCH /api/cars/:id: the rent / return business operation
async function toggleAvailability(car, button) {
  button.disabled = true
  try {
    const updated = await request(`${API}/${encodeURIComponent(car.id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ available: !car.available })
    })
    showToast(`${updated.brand} ${updated.model} is now ${updated.available ? 'free' : 'rented'}.`)
    await Promise.all([loadCars(), loadStats()])
  } catch (error) {
    showToast(error.message, 'error')
    button.disabled = false
  }
}

// DELETE /api/cars/:id with confirmation
function askConfirmation(message) {
  confirmText.textContent = message
  confirmDialog.returnValue = ''
  confirmDialog.showModal()
  return new Promise((resolve) => {
    confirmDialog.addEventListener('close', () => resolve(confirmDialog.returnValue === 'confirm'), {
      once: true
    })
  })
}

async function deleteCar(car) {
  const confirmed = await askConfirmation(
    `${car.brand} ${car.model} (${car.year}) will be removed from the fleet. This cannot be undone.`
  )
  if (!confirmed) return

  try {
    await request(`${API}/${encodeURIComponent(car.id)}`, { method: 'DELETE' })
    showToast(`${car.brand} ${car.model} was deleted.`)
    if (editingId === car.id) stopEdit()
    await Promise.all([loadCars(), loadStats()])
  } catch (error) {
    // 409: the API refuses to delete a rented car
    const message =
      error.status === 409
        ? `${car.brand} ${car.model} is rented right now. Return it before deleting.`
        : error.message
    showToast(message, 'error')
  }
}

// ---------- Form: create (POST) and edit (PUT) ----------
function numberOrUndefined(value) {
  return value.trim() === '' ? undefined : Number(value)
}

function readForm() {
  const fd = new FormData(form)
  return {
    brand: fd.get('brand').trim(),
    model: fd.get('model').trim(),
    year: numberOrUndefined(fd.get('year')),
    category: fd.get('category'),
    pricePerDay: numberOrUndefined(fd.get('pricePerDay')),
    available: fd.get('available') === 'on',
    features: fd
      .get('features')
      .split(',')
      .map((feature) => feature.trim())
      .filter((feature) => feature !== '')
  }
}

function clearFormMessages() {
  formError.replaceChildren()
  formSuccess.textContent = ''
  for (const field of form.querySelectorAll('[aria-invalid]')) {
    field.removeAttribute('aria-invalid')
  }
}

function showFormErrors(error) {
  if (error.details.length === 0) {
    formError.textContent = error.message
    return
  }
  const list = el('ul')
  for (const detail of error.details) {
    list.append(el('li', '', detail.message))
    const field = form.elements[detail.field]
    if (field) field.setAttribute('aria-invalid', 'true')
  }
  formError.replaceChildren(list)
}

function startEdit(car) {
  editingId = car.id
  clearFormMessages()
  form.elements.brand.value = car.brand
  form.elements.model.value = car.model
  form.elements.year.value = car.year
  form.elements.pricePerDay.value = car.pricePerDay
  form.elements.category.value = car.category
  form.elements.features.value = (car.features || []).join(', ')
  form.elements.available.checked = car.available

  formTitle.textContent = `Edit ${car.brand} ${car.model}`
  submitButton.textContent = 'Save changes'
  cancelEditButton.hidden = false
  document.getElementById('ticket').scrollIntoView({ behavior: 'smooth', block: 'start' })
  form.elements.brand.focus({ preventScroll: true })
}

function stopEdit() {
  editingId = null
  form.reset()
  formTitle.textContent = 'Add a car to the fleet'
  submitButton.textContent = 'Park this car'
  cancelEditButton.hidden = true
}

cancelEditButton.addEventListener('click', () => {
  stopEdit()
  clearFormMessages()
})

form.addEventListener('submit', async (event) => {
  event.preventDefault() // no page reload
  clearFormMessages()

  const isEdit = editingId !== null
  const url = isEdit ? `${API}/${encodeURIComponent(editingId)}` : API
  const method = isEdit ? 'PUT' : 'POST'

  submitButton.disabled = true
  submitButton.textContent = 'Saving…'

  try {
    const car = await request(url, { method, body: JSON.stringify(readForm()) })
    highlightId = car.id
    stopEdit()
    formSuccess.textContent = isEdit
      ? `${car.brand} ${car.model} was updated.`
      : `${car.brand} ${car.model} is parked.`
    await Promise.all([loadCars(), loadStats()])
  } catch (error) {
    submitButton.textContent = isEdit ? 'Save changes' : 'Park this car'
    showFormErrors(error)
  } finally {
    submitButton.disabled = false
  }
})

// ---------- Search, filter, sort, pagination ----------
function changeQuery(changes) {
  Object.assign(query, changes)
  loadCars()
}

searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer)
  // wait until the user stops typing, so we do not send a request on every key
  searchTimer = setTimeout(() => changeQuery({ search: searchInput.value.trim(), page: 1 }), 300)
})

filter.addEventListener('change', (event) => {
  changeQuery({ category: event.target.value, page: 1 })
})

sortSelect.addEventListener('change', () => {
  orderSelect.disabled = sortSelect.value === ''
  changeQuery({ sort: sortSelect.value, page: 1 })
})

orderSelect.addEventListener('change', () => changeQuery({ order: orderSelect.value, page: 1 }))
limitSelect.addEventListener('change', () => changeQuery({ limit: Number(limitSelect.value), page: 1 }))
prevButton.addEventListener('click', () => changeQuery({ page: query.page - 1 }))
nextButton.addEventListener('click', () => changeQuery({ page: query.page + 1 }))

function resetFilters() {
  searchInput.value = ''
  sortSelect.value = ''
  orderSelect.value = 'asc'
  orderSelect.disabled = true
  limitSelect.value = '9'
  filter.querySelector('input[value=""]').checked = true
  changeQuery({ search: '', category: '', sort: '', order: 'asc', page: 1, limit: 9 })
}

resetButton.addEventListener('click', resetFilters)
document.getElementById('details-close').addEventListener('click', () => detailsDialog.close())

// ---------- Start ----------
loadCars()
loadStats()
