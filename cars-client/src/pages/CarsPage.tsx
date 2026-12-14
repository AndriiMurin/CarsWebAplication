import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, Navigate, useSearchParams } from 'react-router';
import CarCard from '../components/CarCard';
import { bodyTypeNames, fuelTypeNames } from '../models/Car';
import { carSearchParams, readCarQuery, sortFields, type CarQuery } from '../models/CarQuery';
import { deleteCar, getCars, getFeatures } from '../services/carService';
import { useAuthStore } from '../store/useAuthStore';
import { useCarUiStore } from '../store/useCarUiStore';
import { queryKeys } from '../queries/queryKeys';

export default function CarsPage() {
  const [params, setParams] = useSearchParams();
  const query = readCarQuery(params);
  const request = { ...query, search: query.search.trim() };
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const showFavoritesOnly = useCarUiStore((state) => state.showFavoritesOnly);
  const setShowFavoritesOnly = useCarUiStore((state) => state.setShowFavoritesOnly);
  const favorites = useCarUiStore((state) => state.favoriteCarIdsByUser);
  const removeFavorite = useCarUiStore((state) => state.removeFavorite);
  const favoriteCarIds = user ? favorites[user.id] ?? [] : [];

  const { data, isPending, isError, error, isFetching, isPlaceholderData } = useQuery({
    queryKey: queryKeys.carsList(request),
    queryFn: ({ signal }) => getCars(request, signal),
    placeholderData: keepPreviousData,
  });
  const features = useQuery({
    queryKey: queryKeys.features,
    queryFn: ({ signal }) => getFeatures(signal),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteCar,
    onSuccess: (_data, id) => {
      if (user) removeFavorite(user.id, id);
      queryClient.removeQueries({ queryKey: queryKeys.car(id) });
      return queryClient.invalidateQueries({ queryKey: queryKeys.cars });
    },
  });

  function update(changes: Partial<CarQuery>) {
    const next = { ...query, pageNumber: 1, ...changes };
    setParams(carSearchParams(next), { replace: changes.search !== undefined });
  }

  function toggleFeature(id: string) {
    const featureIds = query.featureIds.includes(id)
      ? query.featureIds.filter(value => value !== id)
      : [...query.featureIds, id];
    update({ featureIds });
  }

  function handleDelete(id: string) {
    if (window.confirm('Czy na pewno chcesz usunąć ten samochód?')) deleteMutation.mutate(id);
  }

  if (data && !isFetching && !isPlaceholderData && !isError) {
    const lastPage = Math.max(1, data.totalPages);
    if (query.pageNumber > lastPage) {
      const corrected = carSearchParams({ ...query, pageNumber: lastPage });
      return <Navigate replace to={{ search: corrected.toString() }} />;
    }
  }

  const cars = data?.items ?? [];
  const visibleCars = showFavoritesOnly ? cars.filter(car => favoriteCarIds.includes(car.id)) : cars;
  const sizes = [5, 10, 20];
  if (!sizes.includes(query.pageSize)) sizes.push(query.pageSize);

  return (
    <section>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Samochody</h1>
        <Link className="btn btn-primary" to="/cars/new">Dodaj samochód</Link>
      </div>
      {deleteMutation.isError && <p className="alert alert-danger">{deleteMutation.error.message}</p>}
      <div className="cars-toolbar">
        <label>Szukaj
          <input className="form-control" type="search" placeholder="Marka lub model..."
            value={query.search} onChange={event => update({ search: event.target.value })} />
        </label>
        <label>Paliwo
          <select className="form-select" value={query.fuelType}
            onChange={event => update({ fuelType: event.target.value })}>
            <option value="">Wszystkie</option>
            {fuelTypeNames.map((name, value) => <option key={name} value={value}>{name}</option>)}
          </select>
        </label>
        <label>Nadwozie
          <select className="form-select" value={query.bodyType}
            onChange={event => update({ bodyType: event.target.value })}>
            <option value="">Wszystkie</option>
            {bodyTypeNames.map((name, value) => <option key={name} value={value}>{name}</option>)}
          </select>
        </label>
        <label>Sortuj po
          <select className="form-select" value={query.sortBy}
            onChange={event => update({ sortBy: event.target.value as CarQuery['sortBy'] })}>
            {Object.entries(sortFields).map(([field, label]) => <option key={field} value={field}>{label}</option>)}
          </select>
        </label>
        <label>Kierunek
          <select className="form-select" value={query.sortDirection}
            onChange={event => update({ sortDirection: event.target.value as CarQuery['sortDirection'] })}>
            <option value="asc">Rosnąco</option>
            <option value="desc">Malejąco</option>
          </select>
        </label>
        <fieldset>
          <legend className="fs-6">Wyposażenie</legend>
          {features.isPending && <span>Ładowanie wyposażenia...</span>}
          {features.isError && <span role="alert">{features.error.message}</span>}
          {features.data?.map(feature => (
            <label key={feature.id} className="form-check form-check-inline">
              <input className="form-check-input" type="checkbox" checked={query.featureIds.includes(feature.id)}
                onChange={() => toggleFeature(feature.id)} />
              {feature.name}
            </label>
          ))}
        </fieldset>
        <label className="form-check mb-0">
          <input className="form-check-input" type="checkbox" checked={showFavoritesOnly}
            onChange={event => setShowFavoritesOnly(event.target.checked)} />
          Tylko ulubione na tej stronie
        </label>
      </div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <span role="status">
          {data && <>Wyników: {data.totalCount} {showFavoritesOnly && `· Ulubione na stronie: ${visibleCars.length}`}</>}
          {isPending ? 'Ładowanie samochodów...' : isFetching && ' Odświeżanie danych...'}
        </span>
        <label className="d-flex align-items-center gap-2 text-nowrap">Na stronie:
          <select className="form-select" value={query.pageSize}
            onChange={event => update({ pageSize: Number(event.target.value) })}>
            {sizes.map(size => <option key={size}>{size}</option>)}
          </select>
        </label>
      </div>
      {isError && <p className="alert alert-danger" role="alert">{error.message}</p>}
      {data && visibleCars.length === 0 && (
        <p>{cars.length ? 'Brak ulubionych na tej stronie.' : 'Brak samochodów spełniających kryteria.'}</p>
      )}
      <ul className="list-unstyled cars-grid">
        {visibleCars.map(car => (
          <CarCard key={car.id} car={car} onDelete={handleDelete}
            deleting={deleteMutation.isPending} />
        ))}
      </ul>
      {data && data.totalPages > 0 && (
        <nav className="d-flex flex-wrap justify-content-center align-items-center gap-3 mt-4" aria-label="Strony wyników">
          <button className="btn btn-outline-primary" disabled={!data.hasPreviousPage || isPlaceholderData}
            onClick={() => update({ pageNumber: data.pageNumber - 1 })}>Poprzednia</button>
          <span>Strona {data.pageNumber} z {data.totalPages}</span>
          <button className="btn btn-outline-primary" disabled={!data.hasNextPage || isPlaceholderData}
            onClick={() => update({ pageNumber: data.pageNumber + 1 })}>Następna</button>
        </nav>
      )}
    </section>
  );
}
