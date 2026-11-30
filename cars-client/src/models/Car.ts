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

export interface CarPhoto {
    id: string;
    url: string;
    isMain: boolean;
}

export interface Feature {
    id: string;
    name: string;
}

export type NewCar = Omit<Car, 'id' | 'photos' | 'features'>;
