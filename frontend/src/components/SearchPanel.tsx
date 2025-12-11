import { useState } from 'react';
import { setFilters } from '../store/filters';

export default function SearchPanel(){
  const [vehicle, setVehicle] = useState('');
  const [code, setCode] = useState('');
  const [level, setLevel] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const apply = ()=>{
    const filters = { vehicle: vehicle || undefined, code: code || undefined, level: level || undefined, from: from || undefined, to: to || undefined, page: 0 };
    setFilters(filters);
  };

  const reset = () => {
    setVehicle('');
    setCode('');
    setLevel('');
    setFrom('');
    setTo('');
    setFilters({ page: 0, pageSize: 50 });
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '24px',
      borderRadius: '12px',
      marginBottom: '24px',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    }}>
      <h2 style={{ color: 'white', marginTop: 0, marginBottom: '16px' }}>🔍 Search Events</h2>
      <div style={{ display:'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
        <input 
          placeholder="Vehicle ID" 
          value={vehicle} 
          onChange={e=>setVehicle(e.target.value)}
          style={{ padding: '10px 12px', border: 'none', borderRadius: '6px', fontSize: '14px' }}
        />
        <input 
          placeholder="Error Code" 
          value={code} 
          onChange={e=>setCode(e.target.value)}
          style={{ padding: '10px 12px', border: 'none', borderRadius: '6px', fontSize: '14px' }}
        />
        <select 
          value={level} 
          onChange={e=>setLevel(e.target.value)}
          style={{ padding: '10px 12px', border: 'none', borderRadius: '6px', fontSize: '14px', cursor: 'pointer' }}
        >
          <option value="">Any Level</option>
          <option value="INFO">ℹINFO</option>
          <option value="WARN">WARN</option>
          <option value="ERROR">ERROR</option>
        </select>
        <input 
          type="datetime-local" 
          value={from} 
          onChange={e=>setFrom(e.target.value)}
          style={{ padding: '10px 12px', border: 'none', borderRadius: '6px', fontSize: '14px' }}
        />
        <input 
          type="datetime-local" 
          value={to} 
          onChange={e=>setTo(e.target.value)}
          style={{ padding: '10px 12px', border: 'none', borderRadius: '6px', fontSize: '14px' }}
        />
      </div>
      <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
        <button 
          onClick={apply}
          style={{
            padding: '10px 24px',
            background: 'white',
            color: '#667eea',
            border: 'none',
            borderRadius: '6px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s',
            fontSize: '14px'
          }}
          onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
        >
          Apply Filters
        </button>
        <button 
          onClick={reset}
          style={{
            padding: '10px 24px',
            background: 'rgba(255,255,255,0.2)',
            color: 'white',
            border: '2px solid white',
            borderRadius: '6px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s',
            fontSize: '14px'
          }}
          onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
          onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
        >
          🔄 Reset
        </button>
      </div>
    </div>
  );
}