import http from 'node:http'
import { handleRequest } from './modules/router.js'

const server = http.createServer((req, res) => {
    handleRequest(req, res)
})

let PORT
if(process.env.PORT){
    PORT = process.env.PORT
} else {
    PORT = 3000
}


server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`)
})