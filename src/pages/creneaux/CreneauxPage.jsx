import { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { PageShell, ErrorCard } from '../../components/ui/PageShell';
import { RefreshCw, Plus } from 'lucide-react';

export default function CreneauxPage() {
  const [tab, setTab] = useState('slots');
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useApi(`/delivery-slots?page=${page}&limit=20`, [page]);
  const slots = data?.slots ?? data?.data ?? data ?? [];
  const total = data?.pagination?.total ?? data?.total ?? slots.length;

  const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  return (
    <PageShell
      title="Créneaux de Livraison"
      tabs={[
        { key: 'slots', label: 'Créneaux' },
        { key: 'config', label: 'Configuration' },
      ]}
      activeTab={tab}
      onTab={setTab}
      actions={<>
        <button className="btn btn-secondary btn-sm" onClick={refetch}><RefreshCw size={14} /></button>
        <button className="btn btn-primary btn-sm"><Plus size={14} /> Nouveau créneau</button>
      </>}
    >
      {tab === 'slots' && (
        <div className="card">
          {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
          : error ? <ErrorCard message={error} />
          : (
            <>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>#</th><th>Node</th><th>Jour(s)</th><th>Heure début</th><th>Heure fin</th><th>Capacité</th><th>Statut</th></tr>
                  </thead>
                  <tbody>
                    {slots.length === 0
                      ? <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Aucun créneau</td></tr>
                      : slots.map(s => (
                        <tr key={s.id}>
                          <td style={{ fontWeight: 600 }}>#{s.id}</td>
                          <td>{s.node?.name ?? s.node_id ?? '—'}</td>
                          <td>{Array.isArray(s.days_of_week) ? s.days_of_week.map(d => DAYS[d] ?? d).join(', ') : s.day_of_week ?? '—'}</td>
                          <td>{s.start_time ?? '—'}</td>
                          <td>{s.end_time ?? '—'}</td>
                          <td>{s.max_orders ?? '—'}</td>
                          <td><span className={`badge ${s.status === 'active' ? 'badge-success' : 'badge-gray'}`}>{s.status ?? '—'}</span></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
                <span>{total} créneau(x)</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Préc.</button>
                  <span style={{ lineHeight: '30px' }}>Page {page}</span>
                  <button className="btn btn-secondary btn-sm" disabled={slots.length < 20} onClick={() => setPage(p => p + 1)}>Suiv.</button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
      {tab === 'config' && (
        <div className="card" style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
          Configuration des créneaux — à implémenter
        </div>
      )}
    </PageShell>
  );
}
