import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router';
import CarCard from '../components/CarCard';
import { deleteCar, getCars } from '../services/carService';
import { useAuthStore } from '../store/useAuthStore';
import { useCarUiStore } from '../store/useCarUiStore';
import { queryKeys } from '../queries/queryKeys';

export default function CarsPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const searchTerm = useCarUiStore((state) => state.searchTerm);
  const setSearchTerm = useCarUiStore((state) => state.setSearchTerm);
  const showFavoritesOnly = useCarUiStore((state) => state.showFavoritesOnly);
  const setShowFavoritesOnly = useCarUiStore((state) => state.setShowFavoritesOnly);
  const favorites = useCarUiStore((state) => state.favoriteCarIdsByUser);
  const removeFavorite = useCarUiStore((state) => state.removeFavorite);
  const favoriteCarIds = user ? favorites[user.id] ?? [] : [];

  const { data: cars = [], isPending, isError, error } = useQuery({
    queryKey: queryKeys.cars,
    queryFn: ({ signal }) => getCars(signal),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCar,
    onSuccess: (_data, deletedCarId) => {
      if (user) removeFavorite(user.id, deletedCarId);
      void queryClient.invalidateQueries({ queryKey: queryKeys.cars });
    },
  });

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const visibleCars = cars.filter((car) => {
    const matchesSearch = car.brand.toLowerCase().includes(normalizedSearch)
      || car.model.toLowerCase().includes(normalizedSearch);
    const matchesFavorite = !showFavoritesOnly || favoriteCarIds.includes(car.id);
    return matchesSearch && matchesFavorite;
  });

  function handleDelete(id: string) {
    if (!window.confirm('Czy na pewno chcesz usunąć ten samochód?')) return;
    deleteMutation.mutate(id);
  }

  if (isPending) return <p>Ładowanie samochodów...</p>;
  if (isError) {
    return <section><h1>Samochody</h1><p className="alert alert-danger">{error.message}</p></section>;
  }

  return (
    <section>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Samochody</h1>
        <Link className="btn btn-primary" to="/cars/new">Dodaj samochód</Link>
      </div>
      {deleteMutation.isError && <p className="alert alert-danger">{deleteMutation.error.message}</p>}
      <div className="cars-toolbar">
        <input
          className="form-control"
          type="search"
          placeholder="Szukaj po marce lub modelu..."
          aria-label="Szukaj samochodów"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
        <label className="form-check d-flex align-items-center gap-2 mb-0">
          <input
            className="form-check-input mt-0"
            type="checkbox"
            checked={showFavoritesOnly}
            onChange={(event) => setShowFavoritesOnly(event.target.checked)}
          />
          <span className="form-check-label">Tylko ulubione</span>
        </label>
      </div>
      <p>Wyświetlono: {visibleCars.length} z {cars.length}</p>
      {visibleCars.length === 0 ? (
        <p>{cars.length === 0 ? 'Brak samochodów.' : 'Brak samochodów spełniających kryteria.'}</p>
      ) : (
        <ul className="list-unstyled cars-grid">
          {visibleCars.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              onDelete={handleDelete}
              deleting={deleteMutation.isPending}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
