// genuinely same as modules/storage.js but added update and delete

import { readFile, writeFile} from 'node:fs/promises'
import path from 'node:path'

const DATA_FILE = path.join(import.meta.dirname, '..', 'data', 'cars.json')

async function readAll(){
    try {
        const text = await readFile(DATA_FILE, 'utf-8')
        return JSON.parse(text)
    } catch (err) {
        if(err.code === 'ENOENT') {
            await writeAll([])
            return []
        }
        throw err
    }
}

async function writeAll(cars){
    await writeFile(DATA_FILE, JSON.stringify(cars, null, 2))
}

export async function findAll(){
    return readAll()
}

export async function findById(id){
    const cars = await readAll()
    return cars.find((car) => car.id === id) ?? null
}

export async function insert(car){
    const cars = await readAll()
    cars.push(car)
    await writeAll(cars)
    return car
}

export async function replace(id, updatedCar){
    const cars = await readAll()
    const index = cars.findIndex((car) => car.id === id)
    if(index === -1) return null
    cars[index] = updatedCar
    await writeAll(cars)
    return updatedCar
}

export async function remove(id){
    const cars = await readAll()
    const index = cars.findIndex((car) => car.id === id)
    if(index === -1) return false
    cars.splice(index, 1)
    await writeAll(cars)
    return true
}
