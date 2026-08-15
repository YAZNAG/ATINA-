import { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { PageShell, ErrorCard } from '../../components/ui/PageShell';
import { RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const STATUS_MAP = {
  open:      { label: 'En cours', cls: 'badge-info' },
  closed:    { label: 'Clôturée', cls: 'badge-success' },
  cancelled: { label: 'Annulée', cls: 'badge-danger' },
};

export default function PickingPage() {
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useApi(`/picking/sessions?page=${page}&limit=20`, [page]);

  const sessions = data?.sessions ?? data?.data ?? data ?? [];
  const total = data?.pagination?.total ?? data?.total ?? sessions.length;

  return (
    <PageShell
      title="Sessions de Picking"
      tabs={[{ key: 'sessions', label: 'Sessions' }]}
      activeTab="sessions"
      onTab={() => {}}
      actions={<button className="btn btn-secondary btn-sm" onClick={refetch}><RefreshCw size={14} /></button>}
    >
      <div className="card">
        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
        : error ? <ErrorCard message={error} />
        : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>#</th><th>Node</th><th>Picker</th><th>Statut</th><th>Commandes</th><th>Créée le</th><th>Clôturée le</th></tr>
                </thead>
                <tbody>
                  {sessions.length === 0
                    ? <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Aucune session</td></tr>
                    : sessions.map(s => (
                      <tr key={s.id}>
                        <td style={{ fontWeight: 600 }}>#{s.id}</td>
                        <td>{s.node?.name ?? s.node_id}</td>
                        <td>{s.picker?.full_name ?? s.picker_id ?? '—'}</td>
                        <td><span className={`badge ${(STATUS_MAP[s.status]?.cls) ?? 'badge-gray'}`}>{STATUS_MAP[s.status]?.label ?? s.status}</span></td>
                        <td>{s.order_count ?? '—'}</td>
                        <td>{s.created_at ? format(new Date(s.created_at), 'dd MMM HH:mm', { locale: fr }) : '—'}</td>
                        <td>{s.closed_at ? format(new Date(s.closed_at), 'dd MMM HH:mm', { locale: fr }) : '—'}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
              <span>{total} session(s)</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Préc.</button>
                <span style={{ lineHeight: '30px' }}>Page {page}</span>
                <button className="btn btn-secondary btn-sm" disabled={sessions.length < 20} onClick={() => setPage(p => p + 1)}>Suiv.</button>
              </div>
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}
