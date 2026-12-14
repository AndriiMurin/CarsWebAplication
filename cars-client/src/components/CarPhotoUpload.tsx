import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadCarPhoto } from '../services/carService';
import { queryKeys } from '../queries/queryKeys';

interface Props {
  carId: string;
}

export default function CarPhotoUpload({ carId }: Props) {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useMutation({
    mutationFn: (selectedFile: File) => uploadCarPhoto(carId, selectedFile),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.car(carId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.cars }),
      ]);
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
    },
  });

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setFile(event.target.files?.[0] ?? null);
    setFileError('');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;
    if (file.size > 5_000_000) {
      setFileError('Plik nie może przekraczać 5 MB.');
      return;
    }
    setFileError('');
    uploadMutation.mutate(file);
  }

  return (
    <form className="card p-3 mt-3" onSubmit={handleSubmit}>
      <h2 className="h5">Dodaj zdjęcie</h2>
      <label className="form-label" htmlFor="car-photo-file">Plik JPG, PNG lub WebP (do 5 MB)</label>
      <input
        ref={inputRef}
        id="car-photo-file"
        className="form-control"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
      />
      {fileError && <p className="text-danger mt-2 mb-0">{fileError}</p>}
      {uploadMutation.isError && <p className="text-danger mt-2 mb-0">{uploadMutation.error.message}</p>}
      <button className="btn btn-primary mt-3 align-self-start" type="submit" disabled={!file || uploadMutation.isPending}>
        {uploadMutation.isPending ? 'Wysyłanie...' : 'Wyślij zdjęcie'}
      </button>
    </form>
  );
}

