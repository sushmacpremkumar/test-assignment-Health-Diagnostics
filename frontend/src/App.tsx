import SearchPanel from './components/SearchPanel';
import EventsTable from './components/EventsTable';
import SummaryView from './components/SummaryView';

export default function App(){
return (
<div style={{padding:20}}>
<h2>Connected Fleet Health & Diagnostics</h2>
<SearchPanel />
<hr />
<SummaryView />
<hr />
<EventsTable />
</div>
);
}