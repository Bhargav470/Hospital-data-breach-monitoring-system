import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, FileText } from 'lucide-react';

const statusColor = {
  Draft: 'bg-gray-100 text-gray-700',
  Submitted: 'bg-blue-100 text-blue-700',
  Approved: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
};

export default function ComplianceReports() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [breaches, setBreaches] = useState([]);
  const [form, setForm] = useState({ breach_id: '', regulatory_body: '', submitted_by: '', date_filed: '' });

  const fetchData = () => {
    setLoading(true);
    api.get('/compliance').then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
    api.get('/breaches').then(r => setBreaches(r.data.data || [])).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/compliance', form);
      toast.success('Report created!');
      setShowForm(false);
      setForm({ breach_id: '', regulatory_body: '', submitted_by: '', date_filed: '' });
      fetchData();
    } catch { toast.error('Failed'); }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await api.put(`/compliance/${id}/status`, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      fetchData();
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading compliance reports...</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">📋 Compliance Reports</h1>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus size={16} /> New Report
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['ID', 'Breach', 'Hospital', 'Regulatory Body', 'Filed Date', 'Submitted By', 'Status', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(cr => (
              <tr key={cr.report_id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-mono text-gray-500">#{cr.report_id}</td>
                <td className="px-4 py-3 text-gray-600">Breach #{cr.breach_id}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{cr.hospital}</td>
                <td className="px-4 py-3 text-gray-700">{cr.regulatory_body}</td>
                <td className="px-4 py-3 text-gray-600">{cr.date_filed?.split('T')[0]}</td>
                <td className="px-4 py-3 text-gray-600">{cr.submitter || 'N/A'}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor[cr.report_status] || ''}`}>
                    {cr.report_status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {cr.report_status === 'Draft' && (
                      <button onClick={() => handleStatusUpdate(cr.report_id, 'Submitted')}
                        className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded hover:bg-blue-100">Submit</button>
                    )}
                    {cr.report_status === 'Submitted' && (
                      <>
                        <button onClick={() => handleStatusUpdate(cr.report_id, 'Approved')}
                          className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded hover:bg-green-100">Approve</button>
                        <button onClick={() => handleStatusUpdate(cr.report_id, 'Rejected')}
                          className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded hover:bg-red-100">Reject</button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data.length === 0 && <div className="text-center py-8 text-gray-400">No compliance reports found</div>}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-2xl">
            <h2 className="text-lg font-bold mb-4">File Compliance Report</h2>
            <form onSubmit={handleCreate} className="space-y-3">
              <select value={form.breach_id} onChange={e => setForm({ ...form, breach_id: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" required>
                <option value="">Select Breach</option>
                {breaches.map(b => <option key={b.breach_id} value={b.breach_id}>#{b.breach_id} — {b.hospital_name || b.location_of_breach}</option>)}
              </select>
              <input value={form.regulatory_body} onChange={e => setForm({ ...form, regulatory_body: e.target.value })}
                placeholder="Regulatory Body (e.g., HIPAA, CERT-In)" className="w-full border rounded-lg px-3 py-2 text-sm" required />
              <input type="number" value={form.submitted_by} onChange={e => setForm({ ...form, submitted_by: e.target.value })}
                placeholder="Submitted By (Person ID)" className="w-full border rounded-lg px-3 py-2 text-sm" required />
              <input type="date" value={form.date_filed} onChange={e => setForm({ ...form, date_filed: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" required />
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-purple-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-purple-700">Create</button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border py-2 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
