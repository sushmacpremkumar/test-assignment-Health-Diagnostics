import { BehaviorSubject } from 'rxjs';
import { useState, useEffect } from 'react';

export interface Filters {
  vehicle?: string;
  code?: string;
  level?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}

export const defaultFilters: Filters = { page: 0, pageSize: 50 };
export const filters$ = new BehaviorSubject<Filters>(defaultFilters);

export function setFilters(patch: Partial<Filters>){
  filters$.next({ ...filters$.value, ...patch });
}

export function useFilters() {
  const [filters, setCurrentFilters] = useState<Filters>(filters$.value);
  
  useEffect(() => {
    const subscription = filters$.subscribe(setCurrentFilters);
    return () => subscription.unsubscribe();
  }, []);
  
  return filters;
}