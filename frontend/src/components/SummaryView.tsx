import React, { useEffect, useState } from 'react';
import { topCodes$, errorsPerVehicle$ } from '../store/eventsStore';


export default function SummaryView(){
const [codes, setCodes] = useState<any[]>([]);
const [perVehicle, setPerVehicle] = useState<any[]>([]);


useEffect(()=>{
const s1 = topCodes$.subscribe({ next: v => setCodes(v), error: ()=>setCodes([]) });
const s2 = errorsPerVehicle$.subscribe({ next: v => setPerVehicle(v), error: ()=>setPerVehicle([]) });
return ()=>{ s1.unsubscribe(); s2.unsubscribe(); };
},[]);


return (
<div style={{display:'flex',gap:20}}>
<div>
<h4>Top codes</h4>
<ol>
{codes.map((c:any)=> <li key={c.code}>{c.code} — {c.count}</li>)}
</ol>
</div>
<div>
<h4>Errors per vehicle</h4>
<ul>
{perVehicle.map((p:any)=> <li key={p.vehicleId}>{p.vehicleId} — {p.errors}</li>)}
</ul>
</div>
</div>
);
}