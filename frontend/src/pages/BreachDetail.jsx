import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { ArrowLeft, MapPin, Calendar, Users, Building2, Shield, Search, Bell, FileText } from 'lucide-react';

const statusColor = {
  Open: 'bg-red-100 text-red-700',
  Investigating: 'bg-blue-100 text-blue-700',
  Closed: 'bg-green-100 text-green-700',
  Pending: 'bg-yellow-100 text-yellow-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Completed: 'bg-green-100 text-green-700',
  Sent: 'bg-green-100 text-green-700',
  Failed: 'bg-red-100 text-red-700',
  Draft: 'bg-gray-100 text-gray-700',
  Submitted: 'bg-blue-100 text-blue-700',
  Approved: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
};

const Badge = ({ status }) => (
  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor[status] || 'bg-gray-100 text-gray-600'}`}>
    {status}
  </span>
);

export default function BreachDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [breach, setBreach] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/breaches/${id}`)
      .then(r => setBreach(r.data))
      .catch(() => navigate('/breaches'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading breach details...</div>;
  if (!breach) return <div className="p-8 text-center text-gray-500">Breach not found</div>;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/breaches')} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-800">Breach #{breach.breach_id}</h1>
          <p className="text-sm text-gray-500">{breach.type_name} — {breach.category}</p>
        </div>
        <Badge status={breach.status} />
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 rounded-lg"><Building2 size={20} className="text-blue-600" /></div>
          <div>
            <p className="text-xs text-gray-500">Hospital</p>
            <p className="text-sm font-semibold text-gray-800">{breach.hospital_name}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
          <div className="p-2.5 bg-orange-50 rounded-lg"><MapPin size={20} className="text-orange-600" /></div>
          <div>
            <p className="text-xs text-gray-500">Location</p>
            <p className="text-sm font-semibold text-gray-800">{breach.location_of_breach}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
          <div className="p-2.5 bg-purple-50 rounded-lg"><Calendar size={20} className="text-purple-600" /></div>
          <div>
            <p className="text-xs text-gray-500">Occurrence Date</p>
            <p className="text-sm font-semibold text-gray-800">{breach.occurrence_date?.split('T')[0]}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
          <div className="p-2.5 bg-red-50 rounded-lg"><Users size={20} className="text-red-600" /></div>
          <div>
            <p className="text-xs text-gray-500">Individuals Affected</p>
            <p className="text-sm font-semibold text-gray-800">{breach.individuals_affected?.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Breach Type Description */}
      {breach.type_description && (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-2">Breach Type Description</h2>
          <p className="text-sm text-gray-600">{breach.type_description}</p>
        </div>
      )}

      {/* Investigations */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-4">
          <Search size={18} className="text-blue-600" />
          <h2 className="font-semibold text-gray-700">Investigations ({breach.investigations?.length || 0})</h2>
        </div>
        {breach.investigations?.length ? (
          <div className="space-y-3">
            {breach.investigations.map(inv => (
              <div key={inv.investigation_id} className="border border-gray-100 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-800">Investigator: {inv.investigator_name}</span>
                  <span className="text-xs text-gray-500">{inv.start_date?.split('T')[0]} → {inv.end_date?.split('T')[0] || 'Ongoing'}</span>
                </div>
                {inv.description && <p className="text-sm text-gray-600 mb-1">{inv.description}</p>}
                {inv.findings && <p className="text-sm text-green-700 bg-green-50 p-2 rounded mt-2">📋 {inv.findings}</p>}
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-gray-400">No investigations yet</p>}
      </div>

      {/* Remediation Actions */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-4">
          <Shield size={18} className="text-green-600" />
          <h2 className="font-semibold text-gray-700">Remediation Actions ({breach.remediations?.length || 0})</h2>
        </div>
        {breach.remediations?.length ? (
          <div className="space-y-3">
            {breach.remediations.map(rem => (
              <div key={rem.action_id} className="border border-gray-100 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">{rem.assignee_name}</p>
                  <p className="text-sm text-gray-600">{rem.action_taken}</p>
                </div>
                <Badge status={rem.status} />
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-gray-400">No remediation actions yet</p>}
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-4">
          <Bell size={18} className="text-yellow-600" />
          <h2 className="font-semibold text-gray-700">Notifications ({breach.notifications?.length || 0})</h2>
        </div>
        {breach.notifications?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Channel', 'Recipient', 'Sent At', 'Status'].map(h => (
                    <th key={h} className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {breach.notifications.map(n => (
                  <tr key={n.notif_id} className="border-b border-gray-50">
                    <td className="px-4 py-2">{n.channel}</td>
                    <td className="px-4 py-2 text-gray-600">{n.recipient}</td>
                    <td className="px-4 py-2 text-gray-600">{n.sent_datetime?.replace('T', ' ').slice(0, 19)}</td>
                    <td className="px-4 py-2"><Badge status={n.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-sm text-gray-400">No notifications sent</p>}
      </div>

      {/* Compliance Reports */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-4">
          <FileText size={18} className="text-purple-600" />
          <h2 className="font-semibold text-gray-700">Compliance Reports ({breach.compliance?.length || 0})</h2>
        </div>
        {breach.compliance?.length ? (
          <div className="space-y-3">
            {breach.compliance.map(cr => (
              <div key={cr.report_id} className="border border-gray-100 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">{cr.regulatory_body}</p>
                  <p className="text-xs text-gray-500">Filed: {cr.date_filed?.split('T')[0]} · By: {cr.submitted_by_name || 'N/A'}</p>
                </div>
                <Badge status={cr.report_status} />
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-gray-400">No compliance reports filed</p>}
      </div>
    </div>
  );
}
