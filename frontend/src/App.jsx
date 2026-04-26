import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Breaches from './pages/Breaches';
import BreachDetail from './pages/BreachDetail';
import Investigations from './pages/Investigations';
import Remediations from './pages/Remediations';
import Patients from './pages/Patients';
import Hospitals from './pages/Hospitals';
import Notifications from './pages/Notifications';
import ComplianceReports from './pages/ComplianceReports';
import AuditLogs from './pages/AuditLogs';
import Analytics from './pages/Analytics';
import Layout from './components/Layout';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="breaches" element={<Breaches />} />
            <Route path="breaches/:id" element={<BreachDetail />} />
            <Route path="investigations" element={<Investigations />} />
            <Route path="remediations" element={<Remediations />} />
            <Route path="patients" element={<Patients />} />
            <Route path="hospitals" element={<Hospitals />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="compliance" element={<ComplianceReports />} />
            <Route path="audit" element={<AuditLogs />} />
            <Route path="analytics" element={<Analytics />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}