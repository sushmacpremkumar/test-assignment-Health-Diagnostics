import axios from 'axios';

const BASE = (import.meta.env.VITE_API_BASE as string) || 'http://localhost:4001';


export async function fetchEvents(params: Record<string, any>){
const res = await axios.get(`${BASE}/events`, { params });
return res.data;
}


export async function fetchAgg(path: string, params: Record<string, any> = {}){
const res = await axios.get(`${BASE}/events/agg/${path}`, { params });
return res.data;
}


export async function ingestLines(text: string){
const res = await axios.post(`${BASE}/events/ingest`, { data: text });
return res.data;
}