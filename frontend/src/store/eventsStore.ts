import { filters$ } from './filters';
import { switchMap, debounceTime, distinctUntilChanged, map, shareReplay } from 'rxjs/operators';
import { from } from 'rxjs';
import * as api from '../api';


// Observable that fetches events whenever filters change
export const eventsResponse$ = filters$.pipe(
debounceTime(150),
distinctUntilChanged((a,b)=>JSON.stringify(a)===JSON.stringify(b)),
switchMap(f => from(api.fetchEvents({
vehicle: f.vehicle,
code: f.code,
level: f.level,
from: f.from,
to: f.to,
limit: f.pageSize,
offset: (f.page||0) * (f.pageSize||50)
})).pipe(
// if api fails, return empty shape
map((r:any)=>({ loading: false, error: null, data: r }))
)),
shareReplay(1)
);


// Aggregates (example)
export const topCodes$ = filters$.pipe(
debounceTime(300),
switchMap(f => from(api.fetchAgg('top-codes', { from: f.from, to: f.to, top: 10 }))),
shareReplay(1)
);


export const errorsPerVehicle$ = filters$.pipe(
debounceTime(300),
switchMap(f => from(api.fetchAgg('errors-per-vehicle', { from: f.from, to: f.to }))),
shareReplay(1)
);