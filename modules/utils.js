export function sendJson(res, status, data) {
    res.writeHead(status, {'Content-Type': "application/json; charset=utf-8"})
    res.end(JSON.stringify(data))
}

export function sendError(res, status, message) {
    sendJson(res, status, {error: message})
}