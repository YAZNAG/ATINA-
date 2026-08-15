import { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { PageShell, ErrorCard } from '../../components/ui/PageShell';
import { Search, RefreshCw, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function ClientsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, loading, error, refetch } = useApi(
    `/customers?page=${page}&limit=20${search ? `&search=${search}` : ''}`,
    [page, search]
  );

  const clients = data?.customers ?? data?.data ?? data ?? [];
  const total = data?.pagination?.total ?? data?.total ?? clients.length;

  return (
    <PageShell
      title="Clients"
      tabs={[{ key: 'list', label: 'Liste des clients' }, { key: 'fiche', label: 'Fiche client' }]}
      activeTab="list"
      onTab={() => {}}
      actions={<button className="btn btn-secondary btn-sm" onClick={refetch}><RefreshCw size={14} /></button>}
    >
      <div className="card">
        <div style={{ marginBottom: 16, maxWidth: 320, position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-control" placeholder="Nom, téléphone, email…" style={{ paddingLeft: 32 }}
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
        : error ? <ErrorCard message={error} />
        : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>#</th><th>Nom</th><th>Téléphone</th><th>Email</th><th>Statut</th><th>Inscrit le</th><th></th></tr>
                </thead>
                <tbody>
                  {clients.length === 0
                    ? <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Aucun client</td></tr>
                    : clients.map(c => (
                      <tr key={c.id}>
                        <td style={{ fontWeight: 600 }}>{c.id}</td>
                        <td>{c.full_name || '—'}</td>
                        <td>{c.phone_number ? `${c.phone_country || ''} ${c.phone_number}` : '—'}</td>
                        <td>{c.email || '—'}</td>
                        <td>
                          <span className={`badge ${c.status === 'active' ? 'badge-success' : 'badge-gray'}`}>
                            {c.status === 'active' ? 'Actif' : c.status}
                          </span>
                        </td>
                        <td>{c.created_at ? format(new Date(c.created_at), 'dd MMM yyyy', { locale: fr }) : '—'}</td>
                        <td><button className="btn btn-secondary btn-sm"><Eye size={13} /></button></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
              <span>{total} client(s)</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Préc.</button>
                <span style={{ lineHeight: '30px' }}>Page {page}</span>
                <button className="btn btn-secondary btn-sm" disabled={clients.length < 20} onClick={() => setPage(p => p + 1)}>Suiv.</button>
              </div>
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}
