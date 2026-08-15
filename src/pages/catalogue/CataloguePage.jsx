import { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { PageShell, ErrorCard } from '../../components/ui/PageShell';
import { Plus, RefreshCw, Search } from 'lucide-react';

const SECTIONS = {
  familles:        { label: 'Familles',         endpoint: '/product-families',   cols: ['Nom', 'Code', 'Catégories'] },
  categories:      { label: 'Catégories',        endpoint: '/categories',          cols: ['Nom', 'Famille', 'Sous-cat.'] },
  sous_categories: { label: 'Sous-catégories',   endpoint: '/sub-categories',      cols: ['Nom', 'Catégorie'] },
  sku:             { label: 'SKU',               endpoint: '/skus',               cols: ['Code', 'Nom', 'Marque', 'Prix', 'Stock', 'Statut'] },
  marques:         { label: 'Marques',           endpoint: '/brands',             cols: ['Nom', 'SKU actifs'] },
  conditionnements:{ label: 'Conditionnements',  endpoint: '/packagings',         cols: ['Libellé', 'Quantité'] },
  unites:          { label: 'Unités',            endpoint: '/units',              cols: ['Nom', 'Abréviation'] },
};

function SimpleTable({ endpoint, cols }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useApi(`${endpoint}?page=${page}&limit=20${search ? `&search=${search}` : ''}`, [endpoint, page, search]);

  const rows = data?.data ?? data ?? [];

  const renderCell = (row, col) => {
    const key = col.toLowerCase().replace(/[^a-z]/g, '_');
    const aliases = [key, col.toLowerCase(), Object.keys(row).find(k => k.toLowerCase().includes(key.slice(0,4)))];
    for (const a of aliases) if (row[a] !== undefined) return String(row[a] ?? '—');
    return '—';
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
                ? <tr><td colSpan={cols.length} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Aucun élément</td></tr>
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
        <span style={{ lineHeight: '30px', fontSize: 13 }}>Page {page}</span>
        <button className="btn btn-secondary btn-sm" disabled={rows.length < 20} onClick={() => setPage(p => p + 1)}>Suiv.</button>
      </div>
    </div>
  );
}

export default function CataloguePage() {
  const keys = Object.keys(SECTIONS);
  const [tab, setTab] = useState(keys[0]);
  const section = SECTIONS[tab];

  return (
    <PageShell
      title="Catalogue Produit"
      tabs={keys.map(k => ({ key: k, label: SECTIONS[k].label }))}
      activeTab={tab}
      onTab={setTab}
    >
      <SimpleTable key={tab} endpoint={section.endpoint} cols={section.cols} />
    </PageShell>
  );
}
