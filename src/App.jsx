import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/auth/LoginPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import CommandesPage from './pages/commandes/CommandesPage';
import CreneauxPage from './pages/creneaux/CreneauxPage';
import PickingPage from './pages/picking/PickingPage';
import CataloguePage from './pages/catalogue/CataloguePage';
import ProduitPage from './pages/masterdata/ProduitPage';
import FamillePage from './pages/masterdata/FamillePage';
import CategoriePage from './pages/masterdata/CategoriePage';
import SousFamillePage from './pages/masterdata/SousFamillePage';
import MarquePage from './pages/masterdata/MarquePage';
import UnitePage from './pages/masterdata/UnitePage';
import OffresPage from './pages/offres/OffresPage';
import StockPage from './pages/stock/StockPage';
import ClientsPage from './pages/clients/ClientsPage';
import SupportPage from './pages/support/SupportPage';
import AdminPage from './pages/admin/AdminPage';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div className="spinner" />
    </div>
  );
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

        {/* Reporting */}
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="stock-distribution" element={<DashboardPage tab="stock" />} />

        {/* Commandes & Livraison */}
        <Route path="commandes" element={<CommandesPage />} />
        <Route path="creneaux" element={<CreneauxPage />} />
        <Route path="livraisons" element={<CreneauxPage defaultTab="livraisons" />} />

        {/* Préparation */}
        <Route path="picking" element={<PickingPage />} />

        {/* Master Data — pages séparées avec CRUD complet */}
        <Route path="catalogue">
          <Route index element={<Navigate to="/catalogue/familles" replace />} />
          <Route path="familles"        element={<FamillePage />} />
          <Route path="sous-familles"   element={<SousFamillePage />} />
          <Route path="categories"      element={<CategoriePage />} />
          <Route path="marques"         element={<MarquePage />} />
          <Route path="unites"          element={<UnitePage />} />
          {/* vues catalogue enrichies */}
          <Route path="produits"        element={<ProduitPage />} />
          <Route path="conditionnements" element={<CataloguePage defaultTab="conditionnements" />} />
          <Route path="hierarchie"      element={<CataloguePage defaultTab="categories" />} />
        </Route>

        {/* Offres */}
        <Route path="offres">
          <Route index element={<Navigate to="/offres/flash-sales" replace />} />
          <Route path="flash-sales" element={<OffresPage defaultTab="flash" />} />
          <Route path="packs"       element={<OffresPage defaultTab="packs" />} />
          <Route path="fidelite"    element={<OffresPage defaultTab="fidelite" />} />
        </Route>

        {/* Réseau & Stock */}
        <Route path="reseau">
          <Route index element={<Navigate to="/reseau/nodes" replace />} />
          <Route path="geographie"  element={<StockPage defaultTab="geo" />} />
          <Route path="nodes"       element={<StockPage defaultTab="nodes" />} />
          <Route path="stock"       element={<StockPage defaultTab="stock" />} />
          <Route path="regles-vente" element={<StockPage defaultTab="regles" />} />
          <Route path="reappro"     element={<StockPage defaultTab="reappro" />} />
        </Route>

        {/* Clients & Support */}
        <Route path="clients" element={<ClientsPage />} />
        <Route path="support" element={<SupportPage />} />

        {/* Admin */}
        <Route path="admin">
          <Route index element={<Navigate to="/admin/roles" replace />} />
          <Route path="roles"   element={<AdminPage defaultTab="roles" />} />
          <Route path="comptes" element={<AdminPage defaultTab="comptes" />} />
          <Route path="config"  element={<AdminPage defaultTab="config" />} />
          <Route path="audit"   element={<AdminPage defaultTab="audit" />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
