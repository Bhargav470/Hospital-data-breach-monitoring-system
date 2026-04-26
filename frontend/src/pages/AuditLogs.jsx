import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Shield } from 'lucide-react';

export default function AuditLogs() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/audit')
      .then(r => setData(r.data))
      .catch(err => {
        if (err.response?.status === 403) setError('Access denied. Admin/Auditor only.');
        else setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (error) return (
    <div className="p-8">
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <Shield size={48} className="text-red-400 mx-auto mb-3" />
        <p className="text-sm text-red-600">{error}</p>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">📝 Audit Logs</h1>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['ID','User','Role','Action','IP','Timestamp'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(log => (
              <tr key={log.log_id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-gray-500">#{log.log_id}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{log.user_name || `User #${log.user_id}`}</td>
                <td className="px-4 py-3 text-gray-600">{log.user_role || '—'}</td>
                <td className="px-4 py-3"><span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{log.action_type}</span></td>
                <td className="px-4 py-3 font-mono text-gray-500 text-xs">{log.ip_address}</td>
                <td className="px-4 py-3 text-gray-600">{log.timestamp?.replace('T',' ').slice(0,19)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {data.length === 0 && <div className="text-center py-8 text-gray-400">No audit logs</div>}
      </div>
    </div>
  );
}
