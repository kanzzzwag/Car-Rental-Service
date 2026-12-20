import * as carService from "../services/cars.service.js";

export async function getCars(req, res) {
  const result = await carService.getCars(req.query);
  res.status(200).json(result);
}

export async function getCarById(req, res) {
  const car = await carService.getCarById(req.params.id);
  res.status(200).json(car);
}

export async function createCar(req, res) {
  const car = await carService.createCar(req.body);
  res.status(201).json(car);
}

export async function replaceCar(req, res) {
  const car = await carService.replaceCar(req.params.id, req.body);
  res.status(200).json(car);
}

export async function updateCar(req, res) {
  const car = await carService.updateCar(req.params.id, req.body);
  res.status(200).json(car);
}

export async function deleteCar(req, res) {
  await carService.deleteCar(req.params.id);
  res.status(204).end();
}

export async function getStats(req, res) {
  const stats = await carService.getStats();
  res.status(200).json(stats);
}
