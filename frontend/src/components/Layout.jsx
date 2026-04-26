import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, AlertTriangle, Search, Shield,
  Users, Building2, Bell, FileText, ClipboardList,
  BarChart3, LogOut, Activity
} from 'lucide-react';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/breaches', label: 'Breach Incidents', icon: AlertTriangle },
  { to: '/investigations', label: 'Investigations', icon: Search },
  { to: '/remediations', label: 'Remediations', icon: Shield },
  { to: '/patients', label: 'Patients', icon: Users },
  { to: '/hospitals', label: 'Hospitals', icon: Building2 },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/compliance', label: 'Compliance', icon: FileText },
  { to: '/audit', label: 'Audit Logs', icon: ClipboardList },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <Activity className="text-red-400" size={24} />
            <div>
              <h1 className="font-bold text-sm">HospitalBreachMS</h1>
              <p className="text-xs text-gray-400">{user?.role}</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors
                 ${isActive ? 'bg-red-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`
              }>
              <Icon size={18} />{label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-gray-700">
          <div className="text-xs text-gray-400 mb-2 px-3">{user?.email}</div>
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 w-full text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg">
            <LogOut size={18} />Logout
          </button>
        </div>
      </div>
      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}