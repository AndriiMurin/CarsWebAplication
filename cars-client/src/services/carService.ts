
import axios from 'axios';
import type { Car } from '../models/Car';
import { carSearchParams, type CarQuery } from '../models/CarQuery';
import type { PagedResult } from '../models/PagedResult';
import type { CarFormValues } from '../models/CarFormValues';
import type { CarPhoto } from '../models/CarPhoto';
import type { Feature } from '../models/Feature';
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
  query: CarQuery,
  signal?: AbortSignal,
): Promise<PagedResult<Car>> {
  try {
    const response = await apiClient.get<PagedResult<Car>>(
      '/cars',
      { params: carSearchParams(query), signal },
    );

    return response.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      throw error;
    }

    throw createServiceError(
      error,
      'Nie udało się pobrać samochodów.',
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
      'Nie udało się pobrać samochodu.',
    );
  }
}

export async function createCar(values: CarFormValues): Promise<Car> {
  try {
    const { featureIds, ...carData } = values;
    const response = await apiClient.post<Car>('/cars', carData);
    await updateCarFeatures(response.data.id, featureIds);
    return await getCarById(response.data.id);
  } catch (error) {
    throw createServiceError(
      error,
      'Nie udało się utworzyć samochodu.',
    );
  }
}

export async function updateCar(id: string, values: CarFormValues): Promise<void> {
  try {
    const { featureIds, ...carData } = values;
    await apiClient.put(`/cars/${id}`, carData);
    await updateCarFeatures(id, featureIds);
  } catch (error) {
    throw createServiceError(
      error,
      'Nie udało się zaktualizować samochodu.',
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
      'Nie udało się usunąć samochodu.',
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
