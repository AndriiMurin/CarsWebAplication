import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router';
import CarForm from '../components/CarForm';
import type { CarFormValues } from '../models/CarFormValues';
import { getCarById, getFeatures, updateCar } from '../services/carService';
import { queryKeys } from '../queries/queryKeys';

const emptyValues: CarFormValues = {
  brand: '', model: '', doorsNumber: 5, luggageCapacity: 0,
  engineCapacity: 0, fuelType: 0, productionDate: '',
  averageFuelConsumption: 0, bodyType: 0, featureIds: [],
};

export default function EditCarPage() {
  const { id } = useParams<{ id: string }>();
  const carId = id ?? '';
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const form = useForm<CarFormValues>({ defaultValues: emptyValues });

  const carQuery = useQuery({
    queryKey: queryKeys.car(carId),
    queryFn: ({ signal }) => getCarById(carId, signal),
    enabled: Boolean(id),
  });
  const featuresQuery = useQuery({
    queryKey: queryKeys.features,
    queryFn: ({ signal }) => getFeatures(signal),
  });

  useEffect(() => {
    if (!carQuery.data) return;
    form.reset({
      brand: carQuery.data.brand,
      model: carQuery.data.model,
      doorsNumber: carQuery.data.doorsNumber,
      luggageCapacity: carQuery.data.luggageCapacity,
      engineCapacity: carQuery.data.engineCapacity,
      fuelType: carQuery.data.fuelType,
      productionDate: carQuery.data.productionDate.substring(0, 10),
      averageFuelConsumption: carQuery.data.averageFuelConsumption,
      bodyType: carQuery.data.bodyType,
      featureIds: carQuery.data.features.map((feature) => feature.id),
    });
  }, [carQuery.data, form]);

  const updateMutation = useMutation({
    mutationFn: (values: CarFormValues) => updateCar(carId, values),
    onSuccess: () => navigate(`/cars/${carId}`),
    onSettled: async (_data, error) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.cars }),
        queryClient.invalidateQueries({ queryKey: queryKeys.car(carId), refetchType: error ? 'none' : 'active' }),
      ]);
    },
  });

  if (!id) {
    return <section><h1>Błąd</h1><p className="alert alert-danger">Brak identyfikatora samochodu.</p><Link to="/cars">Wróć do listy</Link></section>;
  }
  if (carQuery.isPending) return <p>Ładowanie danych samochodu...</p>;
  if (carQuery.isError) {
    return <section><h1>Błąd</h1><p className="alert alert-danger">{carQuery.error.message}</p><Link to="/cars">Wróć do listy</Link></section>;
  }

  return (
    <section>
      <h1 className="mb-4">Edytuj samochód</h1>
      {updateMutation.isError && <p className="alert alert-danger">{updateMutation.error.message}</p>}
      {featuresQuery.isError && <p className="alert alert-danger">{featuresQuery.error.message}</p>}
      <CarForm
        form={form}
        features={featuresQuery.data ?? []}
        featuresPending={featuresQuery.isPending}
        featuresError={featuresQuery.isError ? featuresQuery.error.message : undefined}
        saving={updateMutation.isPending}
        buttonText="Zapisz zmiany"
        onSave={(values) => updateMutation.mutate(values)}
        cancelTo={`/cars/${carId}`}
      />
    </section>
  );
}
