import { useEffect, useState } from 'react';
import api from '../api/axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer, Legend } from 'recharts';
import { AlertTriangle, CheckCircle, Search, Building2, Users, TrendingUp } from 'lucide-react';

const COLORS = ['#ef4444','#f97316','#3b82f6','#10b981','#8b5cf6'];

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-3xl font-bold text-gray-800 mt-1">{value?.toLocaleString() ?? '—'}</p>
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/dashboard').then(r => setStats(r.data)).catch(console.error);
  }, []);

  if (!stats) return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">📊 Dashboard Overview</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard label="Total Breaches" value={stats.total_breaches} icon={AlertTriangle} color="bg-red-500" />
        <StatCard label="Open" value={stats.open_breaches} icon={AlertTriangle} color="bg-orange-500" />
        <StatCard label="Investigating" value={stats.investigating} icon={Search} color="bg-blue-500" />
        <StatCard label="Closed" value={stats.closed} icon={CheckCircle} color="bg-green-500" />
        <StatCard label="Total Affected" value={stats.total_affected} icon={Users} color="bg-purple-500" />
        <StatCard label="Hospitals" value={stats.total_hospitals} icon={Building2} color="bg-gray-600" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Breaches by Type</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={stats.breach_by_type} dataKey="count" nameKey="type_name" cx="50%" cy="50%" outerRadius={90} label={({type_name, count}) => `${type_name}: ${count}`}>
                {stats.breach_by_type.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Monthly Breach Trend</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={[...stats.monthly_breaches].reverse()}>
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#ef4444" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Hospitals + Recent Breaches */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Top Hospitals by Breach Count</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.top_hospitals}>
              <XAxis dataKey="address" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="breach_count" fill="#3b82f6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Recent Breaches</h2>
          <div className="space-y-3">
            {stats.recent_breaches.map(b => (
              <div key={b.breach_id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-700">{b.type_name} — {b.hospital_name}</p>
                  <p className="text-xs text-gray-400">{b.occurrence_date?.split('T')[0]} · {b.individuals_affected?.toLocaleString()} affected</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  b.status === 'Open' ? 'bg-red-100 text-red-700' :
                  b.status === 'Investigating' ? 'bg-blue-100 text-blue-700' :
                  'bg-green-100 text-green-700'}`}>
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}