import type { CarPhoto } from './CarPhoto';
import type { Feature } from './Feature';

export interface Car {
    id: string;
    brand: string;
    model: string;
    doorsNumber: number;
    luggageCapacity: number;
    engineCapacity: number;
    fuelType: number;
    productionDate: string;
    averageFuelConsumption: number;
    bodyType: number;
    photos: CarPhoto[];
    features: Feature[];
}

export type NewCar = Omit<Car, 'id' | 'photos' | 'features'>;

export const fuelTypeNames = ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'LPG'];
export const bodyTypeNames = ['Hatchback', 'Sedan', 'Kombi', 'SUV', 'Roadster'];
