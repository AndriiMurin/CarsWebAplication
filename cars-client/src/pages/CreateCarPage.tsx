import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import CarForm from '../components/CarForm';
import type { CarFormValues } from '../models/CarFormValues';
import { createCar, getFeatures } from '../services/carService';
import { queryKeys } from '../queries/queryKeys';

const defaultValues: CarFormValues = {
  brand: '',
  model: '',
  doorsNumber: 5,
  luggageCapacity: 400,
  engineCapacity: 1600,
  fuelType: 0,
  productionDate: '',
  averageFuelConsumption: 6.5,
  bodyType: 0,
  featureIds: [],
};

export default function CreateCarPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const form = useForm<CarFormValues>({ defaultValues });

  const featuresQuery = useQuery({
    queryKey: queryKeys.features,
    queryFn: ({ signal }) => getFeatures(signal),
  });

  const createMutation = useMutation({
    mutationFn: createCar,
    onSuccess: async (car) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.cars });
      navigate(`/cars/${car.id}`);
    },
  });

  function onSubmit(values: CarFormValues) {
    createMutation.mutate(values);
  }

  return (
    <section>
      <h1 className="mb-4">Dodaj samochód</h1>
      {createMutation.isError && <p className="alert alert-danger">{createMutation.error.message}</p>}
      <CarForm
        form={form}
        features={featuresQuery.data ?? []}
        featuresPending={featuresQuery.isPending}
        featuresError={featuresQuery.isError ? featuresQuery.error.message : undefined}
        saving={createMutation.isPending}
        buttonText="Dodaj samochód"
        onSave={onSubmit}
      />
      <Link className="btn btn-link mt-3 px-0" to="/cars">Powrót do listy</Link>
    </section>
  );
}
