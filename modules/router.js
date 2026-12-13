import { sendJson, sendError } from './utils.js'

export function handleRequest(req, res){
    const url = new URL(req.url, 'http://localhost')

    if (req.method === 'GET' && url.pathname === '/api/cars') {
        return sendJson(res, 200, [{brand: 'Toyota'}])
    }

    sendError(res, 404, 'Route not found')
}