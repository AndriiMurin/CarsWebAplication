
import axios from 'axios';
import type { Car, CarPhoto, Feature, NewCar } from '../models/Car';
import { apiClient } from '../api/apiClient';

function createServiceError(
  error: unknown,
  message: string,
): Error {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      return new Error(
        `${message} Status HTTP: ${error.response.status}.`,
        { cause: error },
      );
    }

    if (error.request) {
      return new Error(
        `${message} Brak odpowiedzi z serwera.`,
        { cause: error },
      );
    }

    return new Error(
      `${message} ${error.message}`,
      { cause: error },
    );
  }

  return new Error(message, { cause: error });
}

export async function getCars(
  signal?: AbortSignal,
): Promise<Car[]> {
  try {
    const response = await apiClient.get<Car[]>(
      '/cars',
      { signal },
    );

    return response.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      throw error;
    }

    throw createServiceError(
      error,
      'Nie udalo sie pobrac samochodow.',
    );
  }
}

export async function getCarById(
  id: string,
  signal?: AbortSignal,
): Promise<Car> {
  try {
    const response = await apiClient.get<Car>(
      `/cars/${id}`,
      { signal },
    );

    return response.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      throw error;
    }

    throw createServiceError(
      error,
      'Nie udalo sie pobrac samochodu.',
    );
  }
}

export async function createCar(
  car: NewCar,
): Promise<Car> {
  try {
    const response = await apiClient.post<Car>(
      '/cars',
      car,
    );

    return response.data;
  } catch (error) {
    throw createServiceError(
      error,
      'Nie udalo sie dodac samochodu.',
    );
  }
}

export async function updateCar(
  id: string,
  car: NewCar,
): Promise<void> {
  try {
    await apiClient.put(
      `/cars/${id}`,
      car,
    );
  } catch (error) {
    throw createServiceError(
      error,
      'Nie udalo sie zaktualizowac samochodu.',
    );
  }
}

export async function deleteCar(
  id: string,
): Promise<void> {
  try {
    await apiClient.delete(
      `/cars/${id}`,
    );
  } catch (error) {
    throw createServiceError(
      error,
      'Nie udalo sie usunac samochodu.',
    );
  }
}

export async function getFeatures(signal?: AbortSignal): Promise<Feature[]> {
  try {
    const response = await apiClient.get<Feature[]>('/features', { signal });
    return response.data;
  } catch (error) {
    if (axios.isCancel(error)) throw error;
    throw createServiceError(error, 'Nie udało się pobrać wyposażenia.');
  }
}

export async function updateCarFeatures(
  id: string,
  featureIds: string[],
): Promise<void> {
  try {
    await apiClient.put(`/cars/${id}/features`, { featureIds });
  } catch (error) {
    throw createServiceError(error, 'Nie udało się zapisać wyposażenia.');
  }
}

export async function uploadCarPhoto(
  id: string,
  file: File,
): Promise<CarPhoto> {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await apiClient.post<CarPhoto>(
      `/cars/${id}/photos`,
      formData,
      { timeout: 30000 },
    );
    return response.data;
  } catch (error) {
    throw createServiceError(error, 'Nie udało się przesłać zdjęcia.');
  }
}

export async function deleteCarPhoto(
  carId: string,
  photoId: string,
): Promise<void> {
  try {
    await apiClient.delete(`/cars/${carId}/photos/${photoId}`);
  } catch (error) {
    throw createServiceError(error, 'Nie udało się usunąć zdjęcia.');
  }
}
