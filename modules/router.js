import { sendJson, sendError } from './utils.js'
import { getAll } from './storage.js'

export async function handleRequest(req, res){
    const url = new URL(req.url, 'http://localhost')

    if (req.method === 'GET' && url.pathname === '/api/cars') {
        const cars = await getAll()
        return sendJson(res, 200, cars)
    }

    sendError(res, 404, 'Route not found')
}