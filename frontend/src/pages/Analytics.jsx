import { useEffect, useState } from 'react';
import api from '../api/axios';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell,
  LineChart, Line, ResponsiveContainer, Legend, AreaChart, Area
} from 'recharts';

const COLORS = ['#ef4444','#f97316','#3b82f6','#10b981','#8b5cf6','#ec4899'];

export default function Analytics() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/dashboard').then(r => setStats(r.data)).catch(console.error);
  }, []);

  if (!stats) return <div className="p-8 text-center text-gray-500">Loading analytics...</div>;

  const statusData = [
    { name: 'Open', value: stats.open_breaches, color: '#ef4444' },
    { name: 'Investigating', value: stats.investigating, color: '#3b82f6' },
    { name: 'Closed', value: stats.closed, color: '#10b981' },
  ];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">📈 Analytics</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Breach Status Distribution</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                outerRadius={100} innerRadius={50}
                label={({name, value}) => `${name}: ${value}`}>
                {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Breach Category Breakdown</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.breach_by_type}>
              <XAxis dataKey="type_name" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" radius={[4,4,0,0]}>
                {stats.breach_by_type.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Trend Area */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Monthly Breach Trend</h2>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={[...stats.monthly_breaches].reverse()}>
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="count" stroke="#8b5cf6" fill="#ede9fe" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Top Hospitals */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Hospitals — Breaches vs Affected</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.top_hospitals}>
              <XAxis dataKey="address" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Legend />
              <Bar yAxisId="left" dataKey="breach_count" fill="#3b82f6" name="Breaches" radius={[4,4,0,0]} />
              <Bar yAxisId="right" dataKey="total_affected" fill="#ef4444" name="Affected" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-5 text-white">
          <p className="text-sm opacity-80">Total Breaches</p>
          <p className="text-3xl font-bold mt-1">{stats.total_breaches}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-5 text-white">
          <p className="text-sm opacity-80">Under Investigation</p>
          <p className="text-3xl font-bold mt-1">{stats.investigating}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-5 text-white">
          <p className="text-sm opacity-80">Total Affected</p>
          <p className="text-3xl font-bold mt-1">{stats.total_affected?.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-5 text-white">
          <p className="text-sm opacity-80">Resolved</p>
          <p className="text-3xl font-bold mt-1">{stats.closed}</p>
        </div>
      </div>
    </div>
  );
}
