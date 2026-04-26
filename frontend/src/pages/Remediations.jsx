import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Shield } from 'lucide-react';

const statusColor = {
  Pending: 'bg-yellow-100 text-yellow-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Completed: 'bg-green-100 text-green-700',
};

export default function Remediations() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [breaches, setBreaches] = useState([]);
  const [form, setForm] = useState({ breach_id: '', responsible_person_id: '', action_taken: '', status: 'Pending' });

  const fetchData = () => {
    setLoading(true);
    api.get('/remediations').then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
    api.get('/breaches').then(r => setBreaches(r.data.data || [])).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/remediations', form);
      toast.success('Remediation created!');
      setShowForm(false);
      setForm({ breach_id: '', responsible_person_id: '', action_taken: '', status: 'Pending' });
      fetchData();
    } catch { toast.error('Failed'); }
  };

  const handleStatusUpdate = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Pending' ? 'In Progress' : 'Completed';
    try {
      await api.put(`/remediations/${id}`, { status: nextStatus, action_taken: '' });
      toast.success(`Status updated to ${nextStatus}`);
      fetchData();
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading remediations...</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">🛡️ Remediation Actions</h1>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus size={16} /> New Action
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['ID', 'Breach', 'Hospital', 'Assignee', 'Action Taken', 'Status', 'Update'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(rem => (
              <tr key={rem.action_id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-mono text-gray-500">#{rem.action_id}</td>
                <td className="px-4 py-3 text-gray-600">Breach #{rem.breach_id}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{rem.hospital}</td>
                <td className="px-4 py-3 text-gray-700">{rem.assignee}</td>
                <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{rem.action_taken}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor[rem.status] || ''}`}>
                    {rem.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {rem.status !== 'Completed' && (
                    <button onClick={() => handleStatusUpdate(rem.action_id, rem.status)}
                      className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-lg hover:bg-blue-100">
                      {rem.status === 'Pending' ? 'Start' : 'Complete'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data.length === 0 && <div className="text-center py-8 text-gray-400">No remediation actions found</div>}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-2xl">
            <h2 className="text-lg font-bold mb-4">Create Remediation Action</h2>
            <form onSubmit={handleCreate} className="space-y-3">
              <select value={form.breach_id} onChange={e => setForm({ ...form, breach_id: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" required>
                <option value="">Select Breach</option>
                {breaches.map(b => <option key={b.breach_id} value={b.breach_id}>#{b.breach_id} — {b.hospital_name || b.location_of_breach}</option>)}
              </select>
              <input type="number" value={form.responsible_person_id} onChange={e => setForm({ ...form, responsible_person_id: e.target.value })}
                placeholder="Responsible Person ID" className="w-full border rounded-lg px-3 py-2 text-sm" required />
              <textarea value={form.action_taken} onChange={e => setForm({ ...form, action_taken: e.target.value })}
                placeholder="Action to be taken" className="w-full border rounded-lg px-3 py-2 text-sm" rows={3} required />
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-700">Create</button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border py-2 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
