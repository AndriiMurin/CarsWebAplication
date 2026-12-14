import { bodyTypeNames, fuelTypeNames } from './Car';

export const sortFields = {
  brand: 'Marka',
  model: 'Model',
  productionDate: 'Data produkcji',
  averageFuelConsumption: 'Spalanie',
};

export interface CarQuery {
  search: string;
  fuelType: string;
  bodyType: string;
  featureIds: string[];
  sortBy: keyof typeof sortFields;
  sortDirection: 'asc' | 'desc';
  pageNumber: number;
  pageSize: number;
}

function positiveInt(value: string | null, fallback: number) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 && number <= 2147483647 ? number : fallback;
}

function enumValue(value: string | null, names: string[]) {
  return value && names.some((_, index) => String(index) === value) ? value : '';
}

export function readCarQuery(params: URLSearchParams): CarQuery {
  const sortBy = Object.keys(sortFields).find(
    key => key.toLowerCase() === params.get('sortBy')?.toLowerCase(),
  );
  const ids = params.getAll('featureIds')
    .map(id => id.toLowerCase())
    .filter(id => /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/.test(id));

  return {
    search: params.get('search') ?? '',
    fuelType: enumValue(params.get('fuelType'), fuelTypeNames),
    bodyType: enumValue(params.get('bodyType'), bodyTypeNames),
    featureIds: [...new Set(ids)].sort(),
    sortBy: (sortBy ?? 'brand') as CarQuery['sortBy'],
    sortDirection: params.get('sortDirection')?.toLowerCase() === 'desc' ? 'desc' : 'asc',
    pageNumber: positiveInt(params.get('pageNumber'), 1),
    pageSize: Math.min(positiveInt(params.get('pageSize'), 10), 50),
  };
}

export function carSearchParams(query: CarQuery) {
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.fuelType) params.set('fuelType', query.fuelType);
  if (query.bodyType) params.set('bodyType', query.bodyType);
  for (const id of query.featureIds) params.append('featureIds', id);
  params.set('sortBy', query.sortBy);
  params.set('sortDirection', query.sortDirection);
  params.set('pageNumber', String(query.pageNumber));
  params.set('pageSize', String(query.pageSize));
  return params;
}
