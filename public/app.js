const carsBox = document.getElementById('cars')
const countText = document.getElementById('count')
const form = document.getElementById('car-form')
const filter = document.getElementById('filter')
const formError = document.getElementById('form-error')
const formSuccess = document.getElementById('form-success')

let newCarId = null // to light the added car

function escapeHtml(text) {
  const div = document.createElement('div')
  div.textContent = String(text)
  return div.innerHTML
}

// which category
function selectedCategory() {
  const checked = filter.querySelector('input[name="category"]:checked')
  return checked ? checked.value : ''
}

// GET /api/cars or GET /api/cars?category=SUV
async function loadCars() {
  const category = selectedCategory()
  const params = new URLSearchParams({ limit: 50 })
  if (category) params.set('category', category)

  try {
    const response = await fetch(`/api/cars?${params}`)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const result = await response.json()
    renderCars(result.data)
  } catch {
    carsBox.innerHTML = '<p class="empty">Could not load cars. Check that the server is running.</p>'
  }
}

function renderCars(cars) {
  const free = cars.filter((car) => car.available).length
  countText.textContent = `${cars.length} cars, ${free} free`

  if (cars.length === 0) {
    carsBox.innerHTML = '<p class="empty">No cars in this category yet. Add one with the form.</p>'
    return
  }

  carsBox.innerHTML = cars.map((car) => {
    const features = (car.features || [])
      .map((f) => `<li>${escapeHtml(f)}</li>`)
      .join('')

    return `
      <article class="bay ${car.available ? '' : 'is-rented'} ${car.id === newCarId ? 'is-new' : ''}">
        <div class="plate">
          <span class="plate-flag">KZ</span>
          <span class="plate-text">${escapeHtml(car.brand)}</span>
        </div>
        <h3 class="bay-model">${escapeHtml(car.model)}</h3>
        <p class="bay-meta">${escapeHtml(car.category)}, ${escapeHtml(car.year)}</p>
        <p class="bay-price">${Number(car.pricePerDay).toLocaleString('ru-RU')} ₸<small> per day</small></p>
        <ul class="bay-features">${features}</ul>
        <p class="bay-status">${car.available ? 'Free' : 'Rented'}</p>
      </article>
    `
  }).join('')
}

// POST /api/cars
form.addEventListener('submit', async (event) => {
  event.preventDefault() // не перезагружать страницу
  formError.textContent = ''
  formSuccess.textContent = ''

  const fd = new FormData(form)
  const newCar = {
    brand: fd.get('brand'),
    model: fd.get('model'),
    year: Number(fd.get('year')),
    category: fd.get('category'),
    pricePerDay: Number(fd.get('pricePerDay')),
    available: fd.get('available') === 'on',
    features: fd.get('features')
      .split(',')
      .map((f) => f.trim())
      .filter((f) => f !== '')
  }
  try {
    const response = await fetch('/api/cars', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCar)
    })
    const data = await response.json()

    if (!response.ok) {
      formError.textContent = data.details // ошибка от сервера (400)
        ? data.details.map((d) => d.message).join('. ')
        : data.message || data.error
      return
    }

    newCarId = data.id
    formSuccess.textContent = `${data.brand} ${data.model} is parked.`
    form.reset()
    loadCars() // обновляем список без перезагрузки страницы
  } catch {
    formError.textContent = 'Could not reach the server. Try again.'
  }
})

filter.addEventListener('change', loadCars)

loadCars()
