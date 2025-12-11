import { useEffect, useState } from 'react';
import { useFilters } from '../store/filters';

interface Props {
  events?: any[];
}

export default function EventsTable({ events }: Props) {
  const filters = useFilters();

  // Internal state
  const [data, setData] = useState<any[]>(events || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch events from API if no events prop
  useEffect(() => {
    if (events && events.length > 0) return; // use passed events if available

    const fetchEvents = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (filters.vehicle) params.append('vehicle', filters.vehicle);
        if (filters.code) params.append('code', filters.code);
        if (filters.level) params.append('level', filters.level);
        if (filters.from) params.append('from', filters.from);
        if (filters.to) params.append('to', filters.to);
        params.append('page', filters.page?.toString() || '0');
        params.append('pageSize', filters.pageSize?.toString() || '50');

        const url = `http://localhost:4001/events?${params.toString()}`;
        console.log('API URL:', url);

        const response = await fetch(url);
        if (!response.ok) throw new Error(`API error: ${response.status}`);

        const result = await response.json();
        console.log('API Response:', result);

        setData(result.items || result.data || result || []);
      } catch (err) {
        console.error('Fetch error:', err);
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [events, filters]);

  if (loading) return <div style={{ padding: '20px' }}>Loading events...</div>;
  if (error) return <div style={{ padding: '20px', color: 'red' }}>Error: {error}</div>;
  if (!data.length) return <div style={{ padding: '20px' }}>No events found.</div>;

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
      <thead>
        <tr style={{ background: '#f0f0f0' }}>
          <th style={{ padding: '12px', border: '1px solid #ddd' }}>Time</th>
          <th style={{ padding: '12px', border: '1px solid #ddd' }}>Vehicle</th>
          <th style={{ padding: '12px', border: '1px solid #ddd' }}>Level</th>
          <th style={{ padding: '12px', border: '1px solid #ddd' }}>Code</th>
          <th style={{ padding: '12px', border: '1px solid #ddd' }}>Message</th>
        </tr>
      </thead>
      <tbody>
        {data.map(event => (
          <tr key={event.id}>
            <td style={{ padding: '12px', border: '1px solid #ddd' }}>
              {new Date(event.timestamp).toLocaleString()}
            </td>
            <td style={{ padding: '12px', border: '1px solid #ddd' }}>{event.vehicleId}</td>
            <td style={{ padding: '12px', border: '1px solid #ddd' }}>
              <span
                style={{
                  color: event.level === 'ERROR' ? 'red' : event.level === 'WARN' ? 'orange' : 'green',
                  fontWeight: 'bold',
                }}
              >
                {event.level}
              </span>
            </td>
            <td style={{ padding: '12px', border: '1px solid #ddd' }}>{event.code}</td>
            <td style={{ padding: '12px', border: '1px solid #ddd' }}>{event.message}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
