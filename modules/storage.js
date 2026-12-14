import { readFile, writeFile} from 'node:fs/promises'
import path from 'node:path'

const DATA_FILE = path.join(import.meta.dirname, '..', 'data', 'cars.json')

export async function getAll(){
    try {
        const text = await readFile(DATA_FILE, 'utf-8')
        return JSON.parse(text)
    } catch (err) {
        if (err.code === 'ENOENT') {
            await writeFile(DATA_FILE, '[]')
            return []
        }
        throw err
    }
}

export async function getById(id) {
    const cars = await getAll()
    return cars.find((car) => car.id === id)
}

export async function create(car){
    const cars = await getAll()
    cars.push(car)
    await writeFile(DATA_FILE, JSON.stringify(cars, null, 2))
    return car
}