
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import CarForm from '../components/CarForm';
import type { Feature, NewCar } from '../models/Car';
import { getCarById, getFeatures, updateCar, updateCarFeatures } from '../services/carService';

export default function EditCarPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [car, setCar] = useState<NewCar | null>(null);
  const [availableFeatures, setAvailableFeatures] = useState<Feature[]>([]);
  const [selectedFeatureIds, setSelectedFeatureIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    async function loadCar(carId: string) {
      try {
        const [data, features] = await Promise.all([
          getCarById(carId, controller.signal),
          getFeatures(controller.signal),
        ]);

        if (!controller.signal.aborted) {
          setCar({
            brand: data.brand,
            model: data.model,
            doorsNumber: data.doorsNumber,
            luggageCapacity: data.luggageCapacity,
            engineCapacity: data.engineCapacity,
            fuelType: data.fuelType,
            productionDate: data.productionDate,
            averageFuelConsumption: data.averageFuelConsumption,
            bodyType: data.bodyType
          });
          setAvailableFeatures(features);
          setSelectedFeatureIds(data.features.map((feature) => feature.id));
          setError('');
        }
      } catch {
        if (!controller.signal.aborted) {
          setError('Nie udało się pobrać samochodu.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadCar(id);

    return () => controller.abort();
  }, [id]);

  async function handleSave(updatedCar: NewCar) {
    if (!id) return;

    setSaving(true);
    setError('');

    let carSaved = false;
    try {
      await updateCar(id, updatedCar);
      carSaved = true;
      await updateCarFeatures(id, selectedFeatureIds);
      navigate(`/cars/${id}`);
    } catch {
      setError(carSaved
        ? 'Dane samochodu zapisano, ale nie udało się zapisać wyposażenia.'
        : 'Nie udało się zaktualizować samochodu.');
    } finally {
      setSaving(false);
    }
  }

  if (!id) {
    return (
      <div>
        <p role="alert">Nie podano identyfikatora samochodu.</p>
        <Link to="/cars">Powrót do listy</Link>
      </div>
    );
  }

  if (loading) {
    return <p>Ładowanie danych samochodu...</p>;
  }

  if (!car) {
    return (
      <div>
        <p role="alert">{error || 'Nie znaleziono samochodu.'}</p>
        <Link to="/cars">Powrót do listy</Link>
      </div>
    );
  }

  return (
    <div>
      <h1>Edytuj samochód</h1>

      {error && <p role="alert">{error}</p>}

      <fieldset className="car-features-picker">
        <legend>Wyposażenie samochodu</legend>
        {availableFeatures.map((feature) => (
          <label key={feature.id}>
            <input
              type="checkbox"
              checked={selectedFeatureIds.includes(feature.id)}
              onChange={(event) => {
                setSelectedFeatureIds((current) => event.target.checked
                  ? [...current, feature.id]
                  : current.filter((id) => id !== feature.id));
              }}
            />
            {feature.name}
          </label>
        ))}
      </fieldset>

      <CarForm
        key={id}
        initialValues={car}
        onSave={handleSave}
        saving={saving}
        buttonText="Zapisz zmiany"
      />

      <p>
        <Link to={`/cars/${id}`}>Anuluj</Link>
      </p>
    </div>
  );
}
