import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Bell, Plus, Mail, MessageSquare } from 'lucide-react';

export default function Notifications() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [breaches, setBreaches] = useState([]);
  const [form, setForm] = useState({ breach_id: '', channel: 'Email', recipient: '' });

  const fetchData = () => {
    setLoading(true);
    api.get('/notifications').then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
    api.get('/breaches').then(r => setBreaches(r.data.data || [])).catch(() => {});
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    try {
      await api.post('/notifications', form);
      toast.success('Notification sent!');
      setShowForm(false);
      setForm({ breach_id: '', channel: 'Email', recipient: '' });
      fetchData();
    } catch { toast.error('Failed'); }
  };

  const statusColor = {
    Sent: 'bg-green-100 text-green-700',
    Failed: 'bg-red-100 text-red-700',
    Pending: 'bg-yellow-100 text-yellow-700',
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading notifications...</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">🔔 Notifications</h1>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus size={16} /> Send Notification
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['ID', 'Breach', 'Hospital', 'Channel', 'Recipient', 'Sent At', 'Status'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(n => (
              <tr key={n.notif_id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-mono text-gray-500">#{n.notif_id}</td>
                <td className="px-4 py-3 text-gray-600">Breach #{n.breach_id}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{n.hospital}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    {n.channel === 'Email' ? <Mail size={14} className="text-blue-500" /> : <MessageSquare size={14} className="text-green-500" />}
                    <span>{n.channel}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600">{n.recipient}</td>
                <td className="px-4 py-3 text-gray-600">{n.sent_datetime?.replace('T', ' ').slice(0, 19)}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor[n.status] || ''}`}>{n.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data.length === 0 && <div className="text-center py-8 text-gray-400">No notifications found</div>}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-2xl">
            <h2 className="text-lg font-bold mb-4">Send Notification</h2>
            <form onSubmit={handleSend} className="space-y-3">
              <select value={form.breach_id} onChange={e => setForm({ ...form, breach_id: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" required>
                <option value="">Select Breach</option>
                {breaches.map(b => <option key={b.breach_id} value={b.breach_id}>#{b.breach_id} — {b.hospital_name || b.location_of_breach}</option>)}
              </select>
              <select value={form.channel} onChange={e => setForm({ ...form, channel: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm" required>
                <option value="Email">Email</option>
                <option value="SMS">SMS</option>
              </select>
              <input value={form.recipient} onChange={e => setForm({ ...form, recipient: e.target.value })}
                placeholder={form.channel === 'Email' ? 'Email address' : 'Phone number'}
                className="w-full border rounded-lg px-3 py-2 text-sm" required />
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-yellow-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-yellow-700">Send</button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border py-2 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
