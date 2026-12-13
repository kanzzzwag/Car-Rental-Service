import { sendJson, sendError } from './utils.js'

export function handleRequest(req, res){
    sendJson(res, 200, {message: 'Hello from router!'})
}