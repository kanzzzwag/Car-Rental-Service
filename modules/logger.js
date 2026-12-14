import { appendFile } from 'node:fs/promises'
import path from 'node:path'

const LOG_FILE = path.join(import.meta.dirname, '..', 'logs', 'requests.log')

export function logRequest(req, res){
    const start = Date.now()

    res.on('finish', async () => {
        const time = new Date().toISOString()
        const duration = Date.now() - start
        const line = `[${time}] ${req.method} ${req.url} ${res.statusCode} ${duration}ms`


        console.log(line)

        try {
            await appendFile(LOG_FILE, line + '\n')
        } catch (err) {
            console.error('Cannot write log:', err.message)
        }
    })
}