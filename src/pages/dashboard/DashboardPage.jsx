import { useEffect, useState } from 'react';
import api from '../../api/client';
import { PageShell, LoadingCard } from '../../components/ui/PageShell';
import { ShoppingCart, DollarSign, Package, AlertTriangle, TrendingUp, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

function KpiCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="card" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
      <div style={{ width: 44, height: 44, borderRadius: 10, background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={20} style={{ color }} />
      </div>
      <div>
        <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.2 }}>{value ?? '—'}</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
        {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('globale');

  useEffect(() => {
    Promise.all([
      api.get('/orders?limit=1').catch(() => null),
      api.get('/stock-levels?limit=1').catch(() => null),
      api.get('/customers?limit=1').catch(() => null),
    ]).then(([orders, stock, customers]) => {
      setStats({
        orders: orders?.data?.data?.pagination?.total ?? orders?.data?.total ?? '—',
        customers: customers?.data?.data?.pagination?.total ?? customers?.data?.total ?? '—',
      });
    }).finally(() => setLoading(false));
  }, []);

  const tabs = [
    { key: 'globale', label: 'Vue Globale' },
    { key: 'commandes', label: 'Commandes' },
    { key: 'stock', label: 'Stock & Rupture' },
    { key: 'preparation', label: 'Préparation' },
  ];

  const mockChart = [
    { day: 'Lun', commandes: 42, ca: 8400 },
    { day: 'Mar', commandes: 38, ca: 7600 },
    { day: 'Mer', commandes: 55, ca: 11000 },
    { day: 'Jeu', commandes: 61, ca: 12200 },
    { day: 'Ven', commandes: 73, ca: 14600 },
    { day: 'Sam', commandes: 89, ca: 17800 },
    { day: 'Dim', commandes: 47, ca: 9400 },
  ];

  return (
    <PageShell
      title="KPI Overview"
      tabs={tabs}
      activeTab={tab}
      onTab={setTab}
      actions={
        <select className="form-control form-select" style={{ width: 160 }}>
          <option>Aujourd'hui</option>
          <option>7 derniers jours</option>
          <option>Ce mois</option>
        </select>
      }
    >
      {loading ? <LoadingCard /> : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16, marginBottom: 24 }}>
            <KpiCard icon={ShoppingCart} label="Commandes totales" value={stats.orders} color="#6366f1" />
            <KpiCard icon={DollarSign} label="CA COD (MAD)" value="—" sub="Encaissé / À encaisser" color="#22c55e" />
            <KpiCard icon={TrendingUp} label="Taux de préparation" value="—" color="#f59e0b" />
            <KpiCard icon={AlertTriangle} label="SKU en rupture" value="—" color="#ef4444" />
            <KpiCard icon={Package} label="Sessions picking" value="—" color="#3b82f6" />
            <KpiCard icon={Users} label="Clients actifs" value={stats.customers} color="#8b5cf6" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="card">
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Commandes / jour (7j)</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={mockChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="commandes" fill="#6366f1" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>CA COD / jour (MAD)</h3>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={mockChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="ca" stroke="#22c55e" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </PageShell>
  );
}
