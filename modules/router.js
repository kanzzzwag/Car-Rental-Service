import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { sendJson, sendError } from './utils.js'
import { getAll, getById } from './storage.js'
import { createCar } from './create.js'

const PUBLIC_DIR = path.join(import.meta.dirname, '..', 'public')

const STATIC_FILES = {
  '/': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/index.html': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/style.css': { file: 'style.css', type: 'text/css; charset=utf-8' },
  '/app.js': { file: 'app.js', type: 'text/javascript; charset=utf-8' }
}

export async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost')
  const pathname = url.pathname
  const brand = url.searchParams.get('brand')

  if (pathname === '/api/cars') {
    if (req.method === 'GET') {
      let cars = await getAll()
      const category = url.searchParams.get('category')

      if (category) {
        cars = cars.filter(
          (car) => car.category.toLowerCase() === category.toLowerCase()
        )
      }
      if (brand) {
        cars = cars.filter((car) => car.brand.toLowerCase() == brand.toLowerCase())
      }
      return sendJson(res, 200, cars)
    }

    if (req.method === 'POST') {
      return createCar(req, res)
    }

    res.setHeader('Allow', 'GET, POST')
    return sendError(res, 405, `Method ${req.method} not allowed on ${pathname}`)
  }

  if (pathname.startsWith('/api/cars/')) {
    const id = pathname.split('/')[3] // '/api/cars/abc' -> ['', 'api', 'cars', 'abc']

    if (req.method === 'GET') {
      const car = await getById(id)
      if (!car) {
        return sendError(res, 404, `Car with id ${id} not found`)
      }
      return sendJson(res, 200, car)
    }

    res.setHeader('Allow', 'GET')
    return sendError(res, 405, `Method ${req.method} not allowed on ${pathname}`)
  }

  if (req.method === 'GET' && STATIC_FILES[pathname]) {
    const { file, type } = STATIC_FILES[pathname]
    const content = await readFile(path.join(PUBLIC_DIR, file))
    res.writeHead(200, { 'Content-Type': type })
    return res.end(content)
  }

  if (pathname.startsWith('/api')) {
    return sendError(res, 404, `Route ${pathname} not found`)
  }
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
  res.end('<h1>404 Not Found</h1><p><a href="/">Go to home page</a></p>')
}
