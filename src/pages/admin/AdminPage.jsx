import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { PageShell, ErrorCard } from '../../components/ui/PageShell';
import { RefreshCw, Plus, Shield } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const TABS = [
  { key: 'roles',   label: 'Rôles' },
  { key: 'comptes', label: 'Comptes' },
  { key: 'config',  label: 'Configuration' },
  { key: 'audit',   label: 'Logs Audit' },
];

function RolesTab() {
  const { data, loading, error, refetch } = useApi('/roles', []);
  const rows = data?.roles ?? data?.data ?? data ?? [];
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 16 }}>
        <button className="btn btn-secondary btn-sm" onClick={refetch}><RefreshCw size={14} /></button>
        <button className="btn btn-primary btn-sm"><Plus size={14} /> Nouveau rôle</button>
      </div>
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
      : error ? <ErrorCard message={error} />
      : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Rôle</th><th>Description</th><th>Utilisateurs</th><th>Permissions</th></tr></thead>
            <tbody>
              {rows.length === 0
                ? <tr><td colSpan={4} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Aucun rôle</td></tr>
                : rows.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}><Shield size={13} style={{ marginRight: 6, color: 'var(--primary)' }} />{r.name}</td>
                    <td>{r.description ?? '—'}</td>
                    <td>{r.users_count ?? '—'}</td>
                    <td>{r.permissions?.length ?? '—'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ComptesTab() {
  const { data, loading, error, refetch } = useApi('/users?limit=20', []);
  const rows = data?.users ?? data?.data ?? data ?? [];
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 16 }}>
        <button className="btn btn-secondary btn-sm" onClick={refetch}><RefreshCw size={14} /></button>
        <button className="btn btn-primary btn-sm"><Plus size={14} /> Nouveau compte</button>
      </div>
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
      : error ? <ErrorCard message={error} />
      : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Statut</th><th>Créé le</th></tr></thead>
            <tbody>
              {rows.length === 0
                ? <tr><td colSpan={5} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Aucun compte</td></tr>
                : rows.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.full_name ?? u.name ?? '—'}</td>
                    <td>{u.email ?? '—'}</td>
                    <td><span className="badge badge-purple">{u.role?.name ?? u.role ?? '—'}</span></td>
                    <td><span className={`badge ${u.status === 'active' ? 'badge-success' : 'badge-gray'}`}>{u.status ?? '—'}</span></td>
                    <td>{u.created_at ? format(new Date(u.created_at), 'dd MMM yyyy', { locale: fr }) : '—'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AuditTab() {
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useApi(`/audit-logs?page=${page}&limit=20`, [page]);
  const rows = data?.logs ?? data?.data ?? data ?? [];
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button className="btn btn-secondary btn-sm" onClick={refetch}><RefreshCw size={14} /></button>
      </div>
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
      : error ? <ErrorCard message={error} />
      : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Action</th><th>Utilisateur</th><th>Entité</th><th>ID</th><th>Date</th></tr></thead>
            <tbody>
              {rows.length === 0
                ? <tr><td colSpan={5} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Aucun log</td></tr>
                : rows.map((l, i) => (
                  <tr key={l.id ?? i}>
                    <td><span className="badge badge-info">{l.action ?? '—'}</span></td>
                    <td>{l.user?.full_name ?? l.user_id ?? '—'}</td>
                    <td>{l.entity ?? l.resource ?? '—'}</td>
                    <td>{l.entity_id ?? '—'}</td>
                    <td>{l.created_at ? format(new Date(l.created_at), 'dd MMM HH:mm', { locale: fr }) : '—'}</td>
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

function ConfigTab() {
  const { data, loading, error } = useApi('/settings', []);
  const settings = data?.settings ?? data ?? {};
  return (
    <div className="card">
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
      : error ? <ErrorCard message={error} />
      : (
        <div>
          {Object.keys(settings).length === 0
            ? <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Aucune configuration disponible via API</div>
            : Object.entries(settings).map(([k, v]) => (
              <div key={k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontWeight: 500 }}>{k}</span>
                <code style={{ fontSize: 13, color: 'var(--text-muted)' }}>{String(v)}</code>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

export default function AdminPage({ defaultTab = 'roles' }) {
  const [tab, setTab] = useState(defaultTab);
  useEffect(() => { setTab(defaultTab); }, [defaultTab]);
  return (
    <PageShell title="Administration" tabs={TABS} activeTab={tab} onTab={setTab}>
      {tab === 'roles'   && <RolesTab />}
      {tab === 'comptes' && <ComptesTab />}
      {tab === 'config'  && <ConfigTab />}
      {tab === 'audit'   && <AuditTab />}
    </PageShell>
  );
}
