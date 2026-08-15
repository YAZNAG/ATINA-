import { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { PageShell, LoadingCard, ErrorCard } from '../../components/ui/PageShell';
import { Plus, Search, RefreshCw, X, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const STATUS_MAP = {
  pending:     { label: 'En attente',   cls: 'badge-warning' },
  confirmed:   { label: 'Confirmée',    cls: 'badge-info' },
  preparing:   { label: 'En préparation', cls: 'badge-purple' },
  ready:       { label: 'Prête',        cls: 'badge-success' },
  delivering:  { label: 'En livraison', cls: 'badge-info' },
  delivered:   { label: 'Livrée',       cls: 'badge-success' },
  cancelled:   { label: 'Annulée',      cls: 'badge-danger' },
};

function StatusBadge({ status }) {
  const s = STATUS_MAP[status] ?? { label: status, cls: 'badge-gray' };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}

function OrderDrawer({ order, onClose }) {
  const [tab, setTab] = useState('detail');
  if (!order) return null;
  const tabs = [
    { key: 'detail', label: 'Détail' },
    { key: 'creneaux', label: 'Créneaux' },
    { key: 'paiement', label: 'Paiement' },
    { key: 'historique', label: 'Suivi statuts' },
  ];
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex' }}>
      <div style={{ flex: 1, background: 'rgba(0,0,0,.3)' }} onClick={onClose} />
      <div className="card" style={{ width: 480, height: '100vh', borderRadius: 0, overflow: 'auto', borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700 }}>Commande #{order.id}</h2>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <div style={{ padding: '0 20px' }}>
          <div className="tabs" style={{ marginBottom: 16 }}>
            {tabs.map(t => <button key={t.key} className={`tab${tab === t.key ? ' active' : ''}`} onClick={() => setTab(t.key)}>{t.label}</button>)}
          </div>
        </div>
        <div style={{ flex: 1, padding: '0 20px 20px' }}>
          {tab === 'detail' && (
            <div>
              <div className="form-group">
                <label>Client</label>
                <div>{order.customer?.full_name || '—'} · {order.customer?.phone_number || '—'}</div>
              </div>
              <div className="form-group">
                <label>Node</label>
                <div>{order.node?.name || '—'}</div>
              </div>
              <div className="form-group">
                <label>Statut</label>
                <StatusBadge status={order.status} />
              </div>
              <div className="form-group">
                <label>Total</label>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{order.total_amount?.toFixed(2) ?? '—'} MAD</div>
              </div>
              <div className="form-group">
                <label>Articles</label>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>SKU</th><th>Qté</th><th>Prix unit.</th></tr></thead>
                    <tbody>
                      {(order.order_items || []).map(item => (
                        <tr key={item.id}>
                          <td>{item.sku?.name || item.sku_id}</td>
                          <td>{item.quantity}</td>
                          <td>{item.unit_price?.toFixed(2)} MAD</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
          {tab === 'paiement' && (
            <div>
              <div className="form-group">
                <label>Montant à encaisser (COD)</label>
                <div style={{ fontWeight: 700, fontSize: 20 }}>{order.total_amount?.toFixed(2) ?? '—'} MAD</div>
              </div>
              <div className="form-group">
                <label>Statut paiement</label>
                <span className={`badge ${order.payment_status === 'paid' ? 'badge-success' : 'badge-warning'}`}>
                  {order.payment_status === 'paid' ? 'Encaissé' : 'En attente'}
                </span>
              </div>
            </div>
          )}
          {tab === 'creneaux' && (
            <div className="form-group"><label>Créneaux</label><div>—</div></div>
          )}
          {tab === 'historique' && (
            <div className="form-group"><label>Historique statuts</label><div>—</div></div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CommandesPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  const url = `/orders?page=${page}&limit=20${status ? `&status=${status}` : ''}${search ? `&search=${search}` : ''}`;
  const { data, loading, error, refetch } = useApi(url, [page, status, search]);

  const orders = data?.orders ?? data?.data ?? data ?? [];
  const total = data?.pagination?.total ?? data?.total ?? orders.length;

  const tabs = [
    { key: 'list', label: 'Liste des commandes' },
  ];

  return (
    <PageShell
      title="Commandes"
      tabs={tabs}
      activeTab="list"
      onTab={() => {}}
      actions={<>
        <button className="btn btn-secondary btn-sm" onClick={refetch}><RefreshCw size={14} /></button>
        <button className="btn btn-primary btn-sm"><Plus size={14} /> Créer une commande</button>
      </>}
    >
      <div className="card">
        <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="form-control" placeholder="Rechercher commande, client…" style={{ paddingLeft: 32 }}
              value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <select className="form-control form-select" style={{ width: 180 }} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
            <option value="">Tous les statuts</option>
            {Object.entries(STATUS_MAP).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
        : error ? <ErrorCard message={error} />
        : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th><th>Client</th><th>Node</th>
                    <th>Total (MAD)</th><th>Statut</th><th>Date</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Aucune commande</td></tr>
                  ) : orders.map(o => (
                    <tr key={o.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(o)}>
                      <td style={{ fontWeight: 600 }}>#{o.id}</td>
                      <td>{o.customer?.full_name || '—'}</td>
                      <td>{o.node?.name || o.node_id}</td>
                      <td style={{ fontWeight: 600 }}>{o.total_amount?.toFixed(2) ?? '—'}</td>
                      <td><StatusBadge status={o.status} /></td>
                      <td>{o.created_at ? format(new Date(o.created_at), 'dd MMM yyyy HH:mm', { locale: fr }) : '—'}</td>
                      <td><ChevronRight size={14} style={{ color: 'var(--text-muted)' }} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
              <span>{total} commande(s)</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Préc.</button>
                <span style={{ lineHeight: '30px' }}>Page {page}</span>
                <button className="btn btn-secondary btn-sm" disabled={orders.length < 20} onClick={() => setPage(p => p + 1)}>Suiv.</button>
              </div>
            </div>
          </>
        )}
      </div>
      <OrderDrawer order={selected} onClose={() => setSelected(null)} />
    </PageShell>
  );
}
