import type { NewCar } from './Car';

export interface CarFormValues extends NewCar {
  featureIds: string[];
}
