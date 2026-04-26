import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Search, Eye } from 'lucide-react';

export default function Breaches() {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [hospitals, setHospitals] = useState([]);
  const [breachTypes, setBreachTypes] = useState([]);
  const [form, setForm] = useState({ hospital_id:'', breach_type_id:'', location_of_breach:'', occurrence_date:'', individuals_affected:'' });
  const navigate = useNavigate();
  const limit = 10;

  const fetchData = () => {
    api.get('/breaches', { params: { page, limit, search, status } })
      .then(r => { setData(r.data.data); setTotal(r.data.total); });
  };

  useEffect(() => { fetchData(); }, [page, search, status]);
  useEffect(() => {
    api.get('/hospitals').then(r => setHospitals(r.data));
    api.get('/breach-types').then(r => setBreachTypes(r.data)).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/breaches', form);
      toast.success('Breach created!');
      setShowForm(false);
      fetchData();
    } catch { toast.error('Failed'); }
  };

  const statusColor = { Open: 'bg-red-100 text-red-700', Investigating: 'bg-blue-100 text-blue-700', Closed: 'bg-green-100 text-green-700' };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">🚨 Breach Incidents</h1>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus size={16} /> New Breach
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search hospital, type..."
            className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg w-full text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
        </div>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">All Status</option>
          <option value="Open">Open</option>
          <option value="Investigating">Investigating</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['ID','Hospital','Type','Category','Location','Date','Affected','Status','Action'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(b => (
              <tr key={b.breach_id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-mono text-gray-500">#{b.breach_id}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{b.hospital_name}</td>
                <td className="px-4 py-3">{b.type_name}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${b.category === 'Cyber' ? 'bg-purple-100 text-purple-700' : b.category === 'Physical' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {b.category}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600">{b.location_of_breach}</td>
                <td className="px-4 py-3 text-gray-600">{b.occurrence_date?.split('T')[0]}</td>
                <td className="px-4 py-3 font-medium">{b.individuals_affected?.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor[b.status]}`}>{b.status}</span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => navigate(`/breaches/${b.breach_id}`)}
                    className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600">
                    <Eye size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
          <span className="text-sm text-gray-500">Showing {(page-1)*limit+1}–{Math.min(page*limit,total)} of {total}</span>
          <div className="flex gap-2">
            <button disabled={page===1} onClick={() => setPage(p => p-1)}
              className="px-3 py-1 border rounded text-sm disabled:opacity-40 hover:bg-gray-50">Prev</button>
            <button disabled={page*limit>=total} onClick={() => setPage(p => p+1)}
              className="px-3 py-1 border rounded text-sm disabled:opacity-40 hover:bg-gray-50">Next</button>
          </div>
        </div>
      </div>

      {/* Create Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-2xl">
            <h2 className="text-lg font-bold mb-4">Report New Breach</h2>
            <form onSubmit={handleCreate} className="space-y-3">
              <select value={form.hospital_id} onChange={e => setForm({...form, hospital_id: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 text-sm" required>
                <option value="">Select Hospital</option>
                {hospitals.map(h => <option key={h.hospital_id} value={h.hospital_id}>{h.address} ({h.type})</option>)}
              </select>
              <select value={form.breach_type_id} onChange={e => setForm({...form, breach_type_id: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 text-sm" required>
                <option value="">Select Breach Type</option>
                {breachTypes.map(t => <option key={t.breach_type_id} value={t.breach_type_id}>{t.type_name} ({t.category})</option>)}
              </select>
              <input value={form.location_of_breach} onChange={e => setForm({...form, location_of_breach: e.target.value})}
                placeholder="Location (e.g. Dept-3)" className="w-full border rounded-lg px-3 py-2 text-sm" required />
              <input type="date" value={form.occurrence_date} onChange={e => setForm({...form, occurrence_date: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 text-sm" required />
              <input type="number" value={form.individuals_affected} onChange={e => setForm({...form, individuals_affected: e.target.value})}
                placeholder="Individuals Affected" className="w-full border rounded-lg px-3 py-2 text-sm" required />
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-red-700">Create</button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border py-2 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}