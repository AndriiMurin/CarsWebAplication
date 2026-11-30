import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router";
import type { Car } from "../models/Car";
import { deleteCarPhoto, getCarById, uploadCarPhoto } from "../services/carService";
import { useCarUiStore } from "../store/useCarUiStore";
import { useAuthStore } from "../store/useAuthStore";

export default function CarDetailsPage() {
  const { id } = useParams<{ id: string }>();

  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deletingPhotoId, setDeletingPhotoId] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const user = useAuthStore((state) => state.user);
  const favoriteCarIdsByUser = useCarUiStore(
    (state) => state.favoriteCarIdsByUser,
  );
  const favoriteCarIds = user ? (favoriteCarIdsByUser[user.id] ?? []) : [];

  const toggleFavorite = useCarUiStore((state) => state.toggleFavorite);

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    async function loadCar(carId: string) {
      try {
        const data = await getCarById(carId, controller.signal);

        if (!controller.signal.aborted) {
          setCar(data);
          setError("");
        }
      } catch {
        if (!controller.signal.aborted) {
          setError("Nie udało się pobrać samochodu.");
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

  const isFavorite = car !== null && favoriteCarIds.includes(car.id);
  const isAdmin = user?.roles.includes("Admin") ?? false;

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!id) return;

    const file = photoInputRef.current?.files?.[0];
    if (!file) {
      setPhotoError("Wybierz zdjęcie.");
      return;
    }
    if (file.size > 5_000_000) {
      setPhotoError("Zdjęcie nie może przekraczać 5 MB.");
      return;
    }

    setUploading(true);
    setPhotoError("");
    try {
      const photo = await uploadCarPhoto(id, file);
      setCar((current) => current
        ? { ...current, photos: [...current.photos, photo] }
        : current);
      if (photoInputRef.current) photoInputRef.current.value = "";
    } catch {
      setPhotoError("Nie udało się przesłać zdjęcia.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDeletePhoto(photoId: string) {
    if (!id || !window.confirm("Czy usunąć to zdjęcie?")) return;

    setDeletingPhotoId(photoId);
    setPhotoError("");
    try {
      await deleteCarPhoto(id, photoId);
      setCar((current) => current
        ? { ...current, photos: current.photos.filter((photo) => photo.id !== photoId) }
        : current);
    } catch {
      setPhotoError("Nie udało się usunąć zdjęcia.");
    } finally {
      setDeletingPhotoId(null);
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
    return <p>Ładowanie samochodu...</p>;
  }

  if (error || !car) {
    return (
      <div>
        <p role="alert">{error || "Nie znaleziono samochodu."}</p>
        <Link to="/cars">Powrót do listy</Link>
      </div>
    );
  }

  return (
    <div>
      <h1>
        {car.brand} {car.model}
      </h1>

      <section className="car-section" aria-labelledby="car-photos-title">
        <h2 id="car-photos-title">Zdjęcia</h2>
        {car.photos.length === 0 ? (
          <p>Brak zdjęć tego samochodu.</p>
        ) : (
          <div className="car-photo-grid">
            {car.photos.map((photo, index) => (
              <div className="car-photo" key={photo.id}>
                <img
                  src={photo.url}
                  alt={`${car.brand} ${car.model}, zdjęcie ${index + 1}`}
                  loading="lazy"
                />
                <div className="car-photo-actions">
                  {photo.isMain && <span>Zdjęcie główne</span>}
                  {isAdmin && (
                    <button
                      type="button"
                      disabled={deletingPhotoId !== null || uploading}
                      onClick={() => void handleDeletePhoto(photo.id)}
                    >
                      {deletingPhotoId === photo.id ? "Usuwanie..." : "Usuń zdjęcie"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <form className="car-photo-upload" onSubmit={(event) => void handleUpload(event)}>
          <label htmlFor="car-photo-file">Dodaj zdjęcie (JPG, PNG lub WebP, do 5 MB)</label>
          <input
            id="car-photo-file"
            ref={photoInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            disabled={uploading}
          />
          <button type="submit" disabled={uploading}>
            {uploading ? "Przesyłanie..." : "Prześlij zdjęcie"}
          </button>
        </form>
        {photoError && <p role="alert">{photoError}</p>}
      </section>

      <section className="car-section" aria-labelledby="car-features-title">
        <h2 id="car-features-title">Wyposażenie</h2>
        {car.features.length === 0 ? (
          <p>Nie przypisano wyposażenia.</p>
        ) : (
          <ul className="car-feature-list">
            {car.features.map((feature) => <li key={feature.id}>{feature.name}</li>)}
          </ul>
        )}
      </section>

      <button
        type="button"
        className={
          isFavorite ? "favorite-button active-favorite" : "favorite-button"
        }
        onClick={() => {
          if (user) {
            toggleFavorite(user.id, car.id);
          }
        }}
      >
        {isFavorite ? "Ulubiony" : "Ulubione"}
      </button>

      <p>
        <strong>ID:</strong> {car.id}
      </p>
      <p>
        <strong>Marka:</strong> {car.brand}
      </p>
      <p>
        <strong>Model:</strong> {car.model}
      </p>
      <p>
        <strong>Liczba drzwi:</strong> {car.doorsNumber}
      </p>
      <p>
        <strong>Pojemność bagażnika:</strong> {car.luggageCapacity} l
      </p>
      <p>
        <strong>Pojemność silnika:</strong> {car.engineCapacity} cm³
      </p>
      <p>
        <strong>Rodzaj paliwa:</strong> {car.fuelType}
      </p>
      <p>
        <strong>Data produkcji:</strong> {car.productionDate}
      </p>
      <p>
        <strong>Średnie spalanie:</strong> {car.averageFuelConsumption} l/100 km
      </p>
      <p>
        <strong>Typ nadwozia:</strong> {car.bodyType}
      </p>

      <Link to={`/cars/${car.id}/edit`}>Edytuj</Link>
      {" | "}
      <Link to="/cars">Powrót do listy</Link>
    </div>
  );
}
