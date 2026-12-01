import type { UseFormReturn } from 'react-hook-form';
import { Link } from 'react-router';
import type { CarFormValues } from '../models/CarFormValues';
import type { Feature } from '../models/Feature';

interface CarFormProps {
  form: UseFormReturn<CarFormValues>;
  features: Feature[];
  featuresPending: boolean;
  featuresError?: string;
  saving: boolean;
  buttonText: string;
  onSave: (values: CarFormValues) => void;
  cancelTo?: string;
}

const fuelTypes = ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'LPG'];
const bodyTypes = ['Hatchback', 'Sedan', 'Kombi', 'SUV', 'Roadster'];

export default function CarForm({
  form,
  features,
  featuresPending,
  featuresError,
  saving,
  buttonText,
  onSave,
  cancelTo,
}: CarFormProps) {
  const { register, handleSubmit, formState: { errors } } = form;

  return (
    <form className="card p-4" onSubmit={handleSubmit(onSave)} noValidate>
      <div className="mb-3">
        <label className="form-label" htmlFor="brand">Marka</label>
        <input id="brand" className={`form-control ${errors.brand ? 'is-invalid' : ''}`} {...register('brand', {
          required: 'Marka jest wymagana',
          minLength: { value: 2, message: 'Marka musi mieć co najmniej 2 znaki' },
        })} />
        {errors.brand && <div className="invalid-feedback">{errors.brand.message}</div>}
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="model">Model</label>
        <input id="model" className={`form-control ${errors.model ? 'is-invalid' : ''}`} {...register('model', { required: 'Model jest wymagany' })} />
        {errors.model && <div className="invalid-feedback">{errors.model.message}</div>}
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="doorsNumber">Liczba drzwi</label>
        <input id="doorsNumber" className={`form-control ${errors.doorsNumber ? 'is-invalid' : ''}`} type="number" {...register('doorsNumber', {
          valueAsNumber: true,
          required: 'Podaj liczbę drzwi',
          min: { value: 2, message: 'Minimum 2 drzwi' },
          max: { value: 5, message: 'Maksimum 5 drzwi' },
        })} />
        {errors.doorsNumber && <div className="invalid-feedback">{errors.doorsNumber.message}</div>}
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="luggageCapacity">Pojemność bagażnika [l]</label>
        <input id="luggageCapacity" className={`form-control ${errors.luggageCapacity ? 'is-invalid' : ''}`} type="number" {...register('luggageCapacity', {
          valueAsNumber: true,
          required: 'Podaj pojemność bagażnika',
          min: { value: 0, message: 'Wartość nie może być ujemna' },
        })} />
        {errors.luggageCapacity && <div className="invalid-feedback">{errors.luggageCapacity.message}</div>}
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="engineCapacity">Pojemność silnika [cm³]</label>
        <input id="engineCapacity" className={`form-control ${errors.engineCapacity ? 'is-invalid' : ''}`} type="number" {...register('engineCapacity', {
          valueAsNumber: true,
          required: 'Podaj pojemność silnika',
          min: { value: 1, message: 'Wartość musi być dodatnia' },
        })} />
        {errors.engineCapacity && <div className="invalid-feedback">{errors.engineCapacity.message}</div>}
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="fuelType">Rodzaj paliwa</label>
        <select id="fuelType" className="form-select" {...register('fuelType', { valueAsNumber: true })}>
          {fuelTypes.map((name, value) => <option key={name} value={value}>{name}</option>)}
        </select>
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="productionDate">Data produkcji</label>
        <input id="productionDate" className={`form-control ${errors.productionDate ? 'is-invalid' : ''}`} type="date" {...register('productionDate', { required: 'Podaj datę produkcji' })} />
        {errors.productionDate && <div className="invalid-feedback">{errors.productionDate.message}</div>}
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="averageFuelConsumption">Średnie spalanie [l/100 km]</label>
        <input id="averageFuelConsumption" className={`form-control ${errors.averageFuelConsumption ? 'is-invalid' : ''}`} type="number" step="0.1" {...register('averageFuelConsumption', {
          valueAsNumber: true,
          required: 'Podaj średnie spalanie',
          min: { value: 0.1, message: 'Wartość musi być dodatnia' },
        })} />
        {errors.averageFuelConsumption && <div className="invalid-feedback">{errors.averageFuelConsumption.message}</div>}
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="bodyType">Typ nadwozia</label>
        <select id="bodyType" className="form-select" {...register('bodyType', { valueAsNumber: true })}>
          {bodyTypes.map((name, value) => <option key={name} value={value}>{name}</option>)}
        </select>
      </div>

      <fieldset className="mb-4">
        <legend className="fs-6">Wyposażenie</legend>
        {featuresPending && <p>Ładowanie wyposażenia...</p>}
        {featuresError && <p className="text-danger" role="alert">{featuresError}</p>}
        {!featuresPending && !featuresError && (
          <div className="row">
            {features.map((feature) => (
              <div className="col-md-6" key={feature.id}>
                <label className="form-check">
                  <input className="form-check-input" type="checkbox" value={feature.id} {...register('featureIds')} />
                  <span className="form-check-label">{feature.name}</span>
                </label>
              </div>
            ))}
          </div>
        )}
      </fieldset>

      <div className="d-flex gap-2">
        <button className="btn btn-primary" type="submit" disabled={saving || featuresPending || Boolean(featuresError)}>
          {saving ? 'Zapisywanie...' : buttonText}
        </button>
        {cancelTo && <Link className="btn btn-secondary" to={cancelTo}>Anuluj</Link>}
      </div>
    </form>
  );
}
