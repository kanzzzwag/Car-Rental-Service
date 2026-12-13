import { readFile } from 'node:fs/promises'
import path from 'node:path'

const DATA_FILE = path.join(import.meta.dirname, '..', 'data', 'cars.json')

export async function getAll(){
    const text = await readFile(DATA_FILE, 'utf-8')
    return JSON.parse(text)
}