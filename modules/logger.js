export function logRequest(req, res){
    const start = Date.now()

    res.on('finish', () => {
        const time = new Date().toISOString()
        const duration = Date.now() - start
        const line = `[${time}] ${req.method} ${req.url} ${res.statusCode} ${duration}ms`


        console.log(line)
    })
}