import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Building2, Mail, Phone, MapPin } from 'lucide-react';

export default function Hospitals() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/hospitals').then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading hospitals...</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">🏥 Hospitals</h1>
        <span className="text-sm text-gray-500">{data.length} hospitals</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.map(h => (
          <div key={h.hospital_id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="p-2.5 bg-blue-50 rounded-lg">
                <Building2 size={20} className="text-blue-600" />
              </div>
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full font-medium">{h.type}</span>
            </div>
            <h3 className="font-semibold text-gray-800 mb-3">{h.address}</h3>
            <div className="space-y-2">
              {h.contact_email && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail size={14} className="text-gray-400" />
                  {h.contact_email}
                </div>
              )}
              {h.phone && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone size={14} className="text-gray-400" />
                  {h.phone}
                </div>
              )}
              {h.zip_code && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin size={14} className="text-gray-400" />
                  ZIP: {h.zip_code}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      {data.length === 0 && <div className="text-center py-8 text-gray-400">No hospitals found</div>}
    </div>
  );
}
