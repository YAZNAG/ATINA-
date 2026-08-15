import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/auth/LoginPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import CommandesPage from './pages/commandes/CommandesPage';
import CreneauxPage from './pages/creneaux/CreneauxPage';
import PickingPage from './pages/picking/PickingPage';
import CataloguePage from './pages/catalogue/CataloguePage';
import OffresPage from './pages/offres/OffresPage';
import StockPage from './pages/stock/StockPage';
import ClientsPage from './pages/clients/ClientsPage';
import SupportPage from './pages/support/SupportPage';
import AdminPage from './pages/admin/AdminPage';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={
        <ProtectedRoute>
          <AppLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="commandes" element={<CommandesPage />} />
        <Route path="creneaux" element={<CreneauxPage />} />
        <Route path="picking" element={<PickingPage />} />
        <Route path="catalogue" element={<CataloguePage />} />
        <Route path="offres" element={<OffresPage />} />
        <Route path="stock" element={<StockPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="support" element={<SupportPage />} />
        <Route path="admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
