import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Search } from 'lucide-react';

export default function Investigations() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [breaches, setBreaches] = useState([]);
  const [personnel, setPersonnel] = useState([]);
  const [form, setForm] = useState({ breach_id: '', responsible_person_id: '', start_date: '', description: '' });

  const fetchData = () => {
    setLoading(true);
    api.get('/investigations').then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
    api.get('/breaches').then(r => setBreaches(r.data.data || [])).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/investigations', form);
      toast.success('Investigation created!');
      setShowForm(false);
      setForm({ breach_id: '', responsible_person_id: '', start_date: '', description: '' });
      fetchData();
    } catch { toast.error('Failed to create'); }
  };

  const handleClose = async (id) => {
    const findings = prompt('Enter investigation findings:');
    if (!findings) return;
    try {
      await api.put(`/investigations/${id}/close`, { findings, end_date: new Date().toISOString().split('T')[0] });
      toast.success('Investigation closed');
      fetchData();
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading investigations...</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">🔍 Investigations</h1>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus size={16} /> New Investigation
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['ID', 'Breach', 'Hospital', 'Investigator', 'Start', 'End', 'Status', 'Action'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(inv => (
              <tr key={inv.investigation_id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-mono text-gray-500">#{inv.investigation_id}</td>
                <td className="px-4 py-3 text-gray-600">Breach #{inv.breach_id}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{inv.hospital}</td>
                <td className="px-4 py-3 text-gray-700">{inv.investigator}</td>
                <td className="px-4 py-3 text-gray-600">{inv.start_date?.split('T')[0]}</td>
                <td className="px-4 py-3 text-gray-600">{inv.end_date?.split('T')[0] || '—'}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${inv.end_date ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                    {inv.end_date ? 'Closed' : 'Active'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {!inv.end_date && (
                    <button onClick={() => handleClose(inv.investigation_id)}
                      className="text-xs bg-green-50 text-green-700 px-3 py-1 rounded-lg hover:bg-green-100">
                      Close
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data.length === 0 && <div className="text-center py-8 text-gray-400">No investigations found</div>}
      </div>

      {/* Create Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-2xl">
            <h2 className="text-lg font-bold mb-4">Start New Investigation</h2>
            <form onSubmit={handleCreate} className="space-y-3">
              <select value={form.breach_id} onChange={e => setForm({ ...form, breach_id: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" required>
                <option value="">Select Breach</option>
                {breaches.map(b => <option key={b.breach_id} value={b.breach_id}>#{b.breach_id} — {b.hospital_name || b.location_of_breach}</option>)}
              </select>
              <input type="number" value={form.responsible_person_id} onChange={e => setForm({ ...form, responsible_person_id: e.target.value })}
                placeholder="Responsible Person ID" className="w-full border rounded-lg px-3 py-2 text-sm" required />
              <input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" required />
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Description" className="w-full border rounded-lg px-3 py-2 text-sm" rows={3} />
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700">Create</button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border py-2 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
