import express from 'express';
import { parseDiagnosticLine, DiagnosticEvent } from '../parser';
import { insertEvent, bulkInsert, queryEvents, aggregateErrorsPerVehicle, mostFrequentCodes, vehiclesInCriticalState } from '../storage';


const router = express.Router();
router.post('/ingest', (req, res) => {
const body = req.body as { data?: string } | string | undefined;
const text = typeof body === 'string' ? body : (body && (body as any).data) || '';
if (!text) return res.status(400).json({ error: 'no data provided' });


const lines = text.split(/\r?\n/).map((l: string) => l.trim()).filter(Boolean);
const parsed: DiagnosticEvent[] = [];
for (const l of lines) {
const p = parseDiagnosticLine(l);
if (p) parsed.push(p);
}
bulkInsert(parsed);
return res.json({ inserted: parsed.length });
});


router.get('/', (req, res) => {
const { vehicle, code, level, from, to, limit, offset } = req.query as any;
const l = limit ? parseInt(limit, 10) : undefined;
const o = offset ? parseInt(offset, 10) : undefined;
try {
const result = queryEvents({ vehicle, code, level, from, to, limit: l, offset: o });
res.json(result);
} catch (e) {
res.status(500).json({ error: 'query failed' });
}
});

router.get('/agg/errors-per-vehicle', (req,res)=>{
const {from,to} = req.query as any;
res.json(aggregateErrorsPerVehicle(from,to));
});


router.get('/agg/top-codes', (req,res)=>{
const {from,to,top} = req.query as any;
res.json(mostFrequentCodes(from,to, top ? Number(top) : 10));
});


router.get('/agg/critical-vehicles', (req,res)=>{
const {from,to,threshold} = req.query as any;
res.json(vehiclesInCriticalState(threshold ? Number(threshold) : 3, from,to));
});


export default router;