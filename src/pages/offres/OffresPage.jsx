import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { PageShell, ErrorCard } from '../../components/ui/PageShell';
import { Plus, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const TABS = [
  { key: 'flash', label: 'Flash Sales', endpoint: '/flash-sales' },
  { key: 'packs', label: 'Packs', endpoint: '/packs' },
  { key: 'fidelite', label: 'Fidélité', endpoint: '/loyalty-programs' },
];

function OffresTable({ endpoint }) {
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useApi(`${endpoint}?page=${page}&limit=20`, [endpoint, page]);
  const rows = data?.data ?? data ?? [];

  const fmtDate = d => d ? format(new Date(d), 'dd MMM yyyy', { locale: fr }) : '—';

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 16 }}>
        <button className="btn btn-secondary btn-sm" onClick={refetch}><RefreshCw size={14} /></button>
        <button className="btn btn-primary btn-sm"><Plus size={14} /> Créer</button>
      </div>
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
      : error ? <ErrorCard message={error} />
      : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Nom</th><th>Statut</th><th>Début</th><th>Fin</th><th>Remise</th></tr>
            </thead>
            <tbody>
              {rows.length === 0
                ? <tr><td colSpan={5} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Aucune offre</td></tr>
                : rows.map((r, i) => (
                  <tr key={r.id ?? i}>
                    <td style={{ fontWeight: 600 }}>{r.name ?? r.title ?? '—'}</td>
                    <td>
                      <span className={`badge ${r.status === 'active' ? 'badge-success' : r.status === 'scheduled' ? 'badge-info' : 'badge-gray'}`}>
                        {r.status ?? '—'}
                      </span>
                    </td>
                    <td>{fmtDate(r.start_date ?? r.starts_at)}</td>
                    <td>{fmtDate(r.end_date ?? r.ends_at)}</td>
                    <td>{r.discount_value ? `${r.discount_value}${r.discount_type === 'percent' ? '%' : ' MAD'}` : '—'}</td>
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

export default function OffresPage({ defaultTab = 'flash' }) {
  const [tab, setTab] = useState(defaultTab);
  useEffect(() => { setTab(defaultTab); }, [defaultTab]);
  const section = TABS.find(t => t.key === tab) ?? TABS[0];

  return (
    <PageShell
      title="Offres & Fidélité"
      tabs={TABS}
      activeTab={tab}
      onTab={setTab}
    >
      <OffresTable key={tab} endpoint={section.endpoint} />
    </PageShell>
  );
}
