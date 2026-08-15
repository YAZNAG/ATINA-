import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { PageShell, ErrorCard } from '../../components/ui/PageShell';
import { RefreshCw, Search, Plus } from 'lucide-react';

const TABS = [
  { key: 'geo', label: 'Géographie', endpoint: '/regions', cols: ['Nom', 'Code', 'Nodes'] },
  { key: 'nodes', label: 'Nodes', endpoint: '/nodes', cols: ['Nom', 'Région', 'Adresse', 'Statut'] },
  { key: 'stock', label: 'Stock actuel', endpoint: '/stock-levels', cols: ['SKU', 'Node', 'Qté disponible', 'Seuil alerte', 'Statut'] },
  { key: 'regles', label: 'Règles de vente', endpoint: '/sale-rules', cols: ['Nom', 'Condition', 'Action', 'Statut'] },
  { key: 'reappro', label: 'Réapprovisionnement', endpoint: '/replenishment', cols: ['SKU', 'Node', 'Qté demandée', 'Statut', 'Date'] },
];

function StockTable({ endpoint, cols }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useApi(`${endpoint}?page=${page}&limit=20${search ? `&search=${search}` : ''}`, [endpoint, page, search]);
  const rows = data?.data ?? data ?? [];

  const renderCell = (row, col) => {
    const k = col.toLowerCase().replace(/[éèê]/g, 'e').replace(/[^a-z]/g, '_');
    const match = Object.keys(row).find(rk =>
      rk.toLowerCase() === k ||
      rk.toLowerCase().includes(k.slice(0, 5)) ||
      col.toLowerCase().includes(rk.toLowerCase().slice(0, 4))
    );
    if (!match) return '—';
    const v = row[match];
    if (v === null || v === undefined) return '—';
    if (typeof v === 'object') return v?.name ?? JSON.stringify(v);
    if (col.toLowerCase().includes('statut')) {
      return <span className={`badge ${v === 'active' || v === 'available' ? 'badge-success' : v === 'low' ? 'badge-warning' : v === 'out' ? 'badge-danger' : 'badge-gray'}`}>{v}</span>;
    }
    return String(v);
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', maxWidth: 280 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-control" placeholder="Rechercher…" style={{ paddingLeft: 32 }}
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={refetch}><RefreshCw size={14} /></button>
          <button className="btn btn-primary btn-sm"><Plus size={14} /> Ajouter</button>
        </div>
      </div>
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
      : error ? <ErrorCard message={error} />
      : (
        <div className="table-wrap">
          <table>
            <thead><tr>{cols.map(c => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>
              {rows.length === 0
                ? <tr><td colSpan={cols.length} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Aucune donnée</td></tr>
                : rows.map((row, i) => (
                  <tr key={row.id ?? i}>
                    {cols.map(c => <td key={c}>{renderCell(row, c)}</td>)}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
        <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Préc.</button>
        <span style={{ fontSize: 13, lineHeight: '30px' }}>Page {page}</span>
        <button className="btn btn-secondary btn-sm" disabled={rows.length < 20} onClick={() => setPage(p => p + 1)}>Suiv.</button>
      </div>
    </div>
  );
}

export default function StockPage({ defaultTab = 'stock' }) {
  const [tab, setTab] = useState(defaultTab);
  useEffect(() => { setTab(defaultTab); }, [defaultTab]);
  const section = TABS.find(t => t.key === tab) ?? TABS[2];

  return (
    <PageShell
      title="Réseau & Stock"
      tabs={TABS}
      activeTab={tab}
      onTab={setTab}
    >
      <StockTable key={tab} endpoint={section.endpoint} cols={section.cols} />
    </PageShell>
  );
}
