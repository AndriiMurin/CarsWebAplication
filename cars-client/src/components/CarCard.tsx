import { Link } from 'react-router';
import type { Car } from '../models/Car';
import { useAuthStore } from '../store/useAuthStore';
import { useCarUiStore } from '../store/useCarUiStore';

interface Props {
  car: Car;
  onDelete: (id: string) => void;
  deleting: boolean;
}

export default function CarCard({ car, onDelete, deleting }: Props) {
  const user = useAuthStore((state) => state.user);
  const favorites = useCarUiStore((state) => state.favoriteCarIdsByUser);
  const toggleFavorite = useCarUiStore((state) => state.toggleFavorite);
  const favoriteCarIds = user ? favorites[user.id] ?? [] : [];
  const isFavorite = favoriteCarIds.includes(car.id);
  const isAdmin = user?.roles.includes('Admin') ?? false;
  const mainPhoto = car.photos.find((photo) => photo.isMain) ?? car.photos[0];

  return (
    <li className="card h-100">
      {mainPhoto && <Link to={`/cars/${car.id}`}><img className="card-img-top car-list-photo" src={mainPhoto.url} alt={`${car.brand} ${car.model}`} loading="lazy" /></Link>}
      <div className="card-body d-flex flex-column align-items-start gap-2">
        <h2 className="h5 card-title mb-0">{car.brand} {car.model}</h2>
        <p className="text-secondary mb-0">{car.features.length} elementów wyposażenia</p>
        <div className="d-flex flex-wrap gap-2 mt-auto pt-2">
          <Link className="btn btn-outline-primary btn-sm" to={`/cars/${car.id}`}>Szczegóły</Link>
          <Link className="btn btn-outline-secondary btn-sm" to={`/cars/${car.id}/edit`}>Edytuj</Link>
          <button type="button" className={`btn btn-sm ${isFavorite ? 'btn-warning' : 'btn-outline-warning'}`} onClick={() => user && toggleFavorite(user.id, car.id)}>
            {isFavorite ? 'W ulubionych' : 'Do ulubionych'}
          </button>
          {isAdmin && <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(car.id)} disabled={deleting}>{deleting ? 'Usuwanie...' : 'Usuń'}</button>}
        </div>
      </div>
    </li>
  );
}
