import { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { PageShell, ErrorCard } from '../../components/ui/PageShell';
import { RefreshCw, Search } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const PRIORITY_MAP = {
  low:    { label: 'Basse',  cls: 'badge-gray' },
  medium: { label: 'Moyenne', cls: 'badge-warning' },
  high:   { label: 'Haute',  cls: 'badge-danger' },
};
const STATUS_MAP = {
  open:       { label: 'Ouvert',     cls: 'badge-info' },
  in_progress:{ label: 'En cours',   cls: 'badge-warning' },
  resolved:   { label: 'Résolu',     cls: 'badge-success' },
  closed:     { label: 'Fermé',      cls: 'badge-gray' },
};

export default function SupportPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useApi(
    `/support/tickets?page=${page}&limit=20${search ? `&search=${search}` : ''}`,
    [page, search]
  );
  const tickets = data?.tickets ?? data?.data ?? data ?? [];
  const total = data?.pagination?.total ?? data?.total ?? tickets.length;

  return (
    <PageShell
      title="Clients & Support"
      tabs={[
        { key: 'tickets', label: 'Tickets Support' },
        { key: 'livraisons', label: 'Incidents Livraison' },
      ]}
      activeTab="tickets"
      onTab={() => {}}
      actions={<button className="btn btn-secondary btn-sm" onClick={refetch}><RefreshCw size={14} /></button>}
    >
      <div className="card">
        <div style={{ marginBottom: 16, maxWidth: 320, position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-control" placeholder="Rechercher ticket…" style={{ paddingLeft: 32 }}
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
        : error ? <ErrorCard message={error} />
        : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>#</th><th>Sujet</th><th>Client</th><th>Priorité</th><th>Statut</th><th>Créé le</th></tr>
                </thead>
                <tbody>
                  {tickets.length === 0
                    ? <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Aucun ticket</td></tr>
                    : tickets.map(t => (
                      <tr key={t.id}>
                        <td style={{ fontWeight: 600 }}>#{t.id}</td>
                        <td>{t.subject ?? t.title ?? '—'}</td>
                        <td>{t.customer?.full_name ?? t.customer_id ?? '—'}</td>
                        <td><span className={`badge ${PRIORITY_MAP[t.priority]?.cls ?? 'badge-gray'}`}>{PRIORITY_MAP[t.priority]?.label ?? t.priority ?? '—'}</span></td>
                        <td><span className={`badge ${STATUS_MAP[t.status]?.cls ?? 'badge-gray'}`}>{STATUS_MAP[t.status]?.label ?? t.status ?? '—'}</span></td>
                        <td>{t.created_at ? format(new Date(t.created_at), 'dd MMM yyyy', { locale: fr }) : '—'}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
              <span>{total} ticket(s)</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Préc.</button>
                <span style={{ lineHeight: '30px' }}>Page {page}</span>
                <button className="btn btn-secondary btn-sm" disabled={tickets.length < 20} onClick={() => setPage(p => p + 1)}>Suiv.</button>
              </div>
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}
