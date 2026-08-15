import { useState, useEffect, useCallback } from 'react';
import api from '../../api/client';
import { PageShell, ErrorCard } from '../../components/ui/PageShell';
import { Plus, Search, RefreshCw, Pencil, Trash2 } from 'lucide-react';
import './CataloguePage.css';

/* ─── helpers ─── */
const label = (item) => item?.name_fr || item?.name || '—';
const statusBadge = (s) =>
  s === 'active' ? <span className="badge badge-success">Actif</span>
  : s === 'inactive' ? <span className="badge badge-gray">Inactif</span>
  : <span className="badge badge-gray">{s}</span>;

/* ══════════════════════════════════════════════
   TAB 1 — CATÉGORIES (liste plate)
══════════════════════════════════════════════ */
function CategoriesTab() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api.get(`/catalog/categories?page=${page}&limit=20${search ? `&search=${encodeURIComponent(search)}` : ''}`)
      .then(r => {
        const d = r.data;
        setRows(d.data ?? d.categories ?? (Array.isArray(d) ? d : []));
        setTotal(d.total ?? d.pagination?.total ?? 0);
      })
      .catch(e => setError(e?.response?.data?.message ?? e.message))
      .finally(() => setLoading(false));
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="cat-card">
      {/* toolbar */}
      <div className="cat-toolbar">
        <div className="cat-search">
          <Search size={14} className="cat-search-icon" />
          <input
            className="form-control"
            placeholder="Rechercher une catégorie…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary btn-sm" onClick={load}><RefreshCw size={14} /></button>
          <button className="btn btn-primary btn-sm"><Plus size={14} /> Ajouter</button>
        </div>
      </div>

      {loading
        ? <div className="cat-center"><div className="spinner" /></div>
        : error
          ? <ErrorCard message={error} />
          : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Nom FR</th>
                    <th>Nom AR</th>
                    <th>Code</th>
                    <th>Famille</th>
                    <th>Statut</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0
                    ? <tr><td colSpan={6} className="cat-empty">Aucune catégorie</td></tr>
                    : rows.map(row => (
                      <tr key={row.id}>
                        <td style={{ fontWeight: 600 }}>{row.name_fr || '—'}</td>
                        <td className="cat-ar">{row.name_ar || '—'}</td>
                        <td><code className="cat-code">{row.code || '—'}</code></td>
                        <td>{row.family?.name_fr || '—'}</td>
                        <td>{statusBadge(row.status)}</td>
                        <td>
                          <div className="flex gap-1">
                            <button className="btn btn-secondary btn-sm"><Pencil size={12} /></button>
                            <button className="btn btn-danger btn-sm"><Trash2 size={12} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="cat-pagination">
              <span>{total} catégorie(s)</span>
              <div className="flex gap-2">
                <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Préc.</button>
                <span className="cat-page-label">Page {page}</span>
                <button className="btn btn-secondary btn-sm" disabled={rows.length < 20} onClick={() => setPage(p => p + 1)}>Suiv.</button>
              </div>
            </div>
          </>
        )}
    </div>
  );
}

/* ══════════════════════════════════════════════
   TAB 2 — FAMILLES & SOUS-FAMILLES (split)
══════════════════════════════════════════════ */
function FamilleCard({ famille, selected, onClick }) {
  return (
    <div
      className={`famille-card${selected ? ' famille-card--selected' : ''}`}
      onClick={onClick}
    >
      <div className="famille-card__actions">
        <button
          className="famille-card__btn"
          onClick={e => { e.stopPropagation(); }}
          title="Modifier"
        >
          <Pencil size={13} />
        </button>
        <button
          className="famille-card__btn famille-card__btn--danger"
          onClick={e => { e.stopPropagation(); }}
          title="Supprimer"
        >
          <Trash2 size={13} />
        </button>
      </div>
      <div className="famille-card__name">{label(famille)}</div>
      {famille.name_ar && <div className="famille-card__name-ar">{famille.name_ar}</div>}
      <div className="famille-card__code">{famille.code || '—'}</div>
    </div>
  );
}

function SousFamilleCard({ sf }) {
  return (
    <div className="sf-card">
      <div className="sf-card__header">
        <div>
          <div className="sf-card__name">{sf.name_fr || '—'}</div>
          {sf.name_ar && <div className="sf-card__name-ar">{sf.name_ar}</div>}
        </div>
        <code className="cat-code">{sf.code || '—'}</code>
      </div>
      <div className="sf-card__footer">
        <span className="sf-card__sku">{sf._count?.articles ?? sf.sku_count ?? 0} SKU liés</span>
        {statusBadge(sf.status)}
      </div>
    </div>
  );
}

function FamillesTab() {
  /* ─ familles ─ */
  const [familles, setFamilles] = useState([]);
  const [famTotal, setFamTotal] = useState(0);
  const [famLoading, setFamLoading] = useState(true);
  const [famError, setFamError] = useState(null);
  const [famSearch, setFamSearch] = useState('');
  const [famPage, setFamPage] = useState(1);
  const [selected, setSelected] = useState(null); // famille selectionnée

  /* ─ sous-familles ─ */
  const [sfs, setSfs] = useState([]);
  const [sfTotal, setSfTotal] = useState(0);
  const [sfLoading, setSfLoading] = useState(false);
  const [sfError, setSfError] = useState(null);
  const [sfSearch, setSfSearch] = useState('');
  const [sfPage, setSfPage] = useState(1);

  /* charger les familles */
  const loadFamilles = useCallback(() => {
    setFamLoading(true);
    setFamError(null);
    api.get(`/catalog/families?page=${famPage}&limit=50${famSearch ? `&search=${encodeURIComponent(famSearch)}` : ''}`)
      .then(r => {
        const d = r.data;
        const list = d.data ?? d.families ?? (Array.isArray(d) ? d : []);
        setFamilles(list);
        setFamTotal(d.total ?? d.pagination?.total ?? list.length);
        if (!selected && list.length > 0) setSelected(list[0]);
      })
      .catch(e => setFamError(e?.response?.data?.message ?? e.message))
      .finally(() => setFamLoading(false));
  }, [famPage, famSearch]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { loadFamilles(); }, [loadFamilles]);

  /* charger les sous-familles quand la famille change */
  const loadSfs = useCallback(() => {
    if (!selected) { setSfs([]); return; }
    setSfLoading(true);
    setSfError(null);
    api.get(`/catalog/sub-categories?family_id=${selected.id}&page=${sfPage}&limit=50${sfSearch ? `&search=${encodeURIComponent(sfSearch)}` : ''}`)
      .then(r => {
        const d = r.data;
        const list = d.data ?? d.sub_categories ?? (Array.isArray(d) ? d : []);
        setSfs(list);
        setSfTotal(d.total ?? d.pagination?.total ?? list.length);
      })
      .catch(e => setSfError(e?.response?.data?.message ?? e.message))
      .finally(() => setSfLoading(false));
  }, [selected, sfPage, sfSearch]);

  useEffect(() => { loadSfs(); }, [loadSfs]);

  return (
    <div className="split-layout">
      {/* ── panneau gauche : Familles ── */}
      <div className="split-left">
        <div className="split-left__header">
          <span className="split-left__title">Familles</span>
          <button className="btn btn-primary btn-sm" style={{ minWidth: 90 }}>
            <Plus size={13} /> Ajouter
          </button>
        </div>

        <div className="cat-search" style={{ marginBottom: 12 }}>
          <Search size={14} className="cat-search-icon" />
          <input
            className="form-control"
            placeholder="Rechercher…"
            value={famSearch}
            onChange={e => { setFamSearch(e.target.value); setFamPage(1); }}
          />
        </div>

        {famLoading
          ? <div className="cat-center"><div className="spinner" /></div>
          : famError
            ? <ErrorCard message={famError} />
            : familles.length === 0
              ? <div className="cat-empty">Aucune famille</div>
              : familles.map(f => (
                <FamilleCard
                  key={f.id}
                  famille={f}
                  selected={selected?.id === f.id}
                  onClick={() => { setSelected(f); setSfPage(1); setSfSearch(''); }}
                />
              ))}

        {famTotal > 50 && (
          <div className="flex gap-2" style={{ marginTop: 8, justifyContent: 'center' }}>
            <button className="btn btn-secondary btn-sm" disabled={famPage === 1} onClick={() => setFamPage(p => p - 1)}>Préc.</button>
            <button className="btn btn-secondary btn-sm" disabled={familles.length < 50} onClick={() => setFamPage(p => p + 1)}>Suiv.</button>
          </div>
        )}
      </div>

      {/* ── panneau droit : Sous-familles ── */}
      <div className="split-right">
        <div className="split-right__header">
          <div>
            <span className="split-right__title">Sous-familles</span>
            {selected && (
              <span className="split-right__context"> dans {label(selected)}</span>
            )}
          </div>
          <button
            className="btn btn-primary btn-sm"
            disabled={!selected}
            style={{ minWidth: 160 }}
          >
            <Plus size={13} /> Ajouter sous-famille
          </button>
        </div>

        <div className="cat-search" style={{ marginBottom: 12 }}>
          <Search size={14} className="cat-search-icon" />
          <input
            className="form-control"
            placeholder="Rechercher une sous-famille…"
            value={sfSearch}
            onChange={e => { setSfSearch(e.target.value); setSfPage(1); }}
            disabled={!selected}
          />
        </div>

        {!selected
          ? <div className="cat-empty">Sélectionner une famille</div>
          : sfLoading
            ? <div className="cat-center"><div className="spinner" /></div>
            : sfError
              ? <ErrorCard message={sfError} />
              : sfs.length === 0
                ? <div className="cat-empty">Aucune sous-famille pour {label(selected)}</div>
                : (
                  <>
                    <div className="sf-grid">
                      {sfs.map(sf => <SousFamilleCard key={sf.id} sf={sf} />)}
                    </div>
                    {sfTotal > 50 && (
                      <div className="flex gap-2" style={{ marginTop: 12, justifyContent: 'center' }}>
                        <button className="btn btn-secondary btn-sm" disabled={sfPage === 1} onClick={() => setSfPage(p => p - 1)}>Préc.</button>
                        <span className="cat-page-label">{sfTotal} sous-famille(s)</span>
                        <button className="btn btn-secondary btn-sm" disabled={sfs.length < 50} onClick={() => setSfPage(p => p + 1)}>Suiv.</button>
                      </div>
                    )}
                  </>
                )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   PAGE PRINCIPALE
══════════════════════════════════════════════ */
const TABS = [
  { key: 'categories',      label: 'Catégories' },
  { key: 'familles',        label: 'Familles & Sous-familles' },
  { key: 'produits',        label: 'Produits (SKU)' },
  { key: 'marques',         label: 'Marques' },
  { key: 'conditionnements',label: 'Conditionnements' },
  { key: 'unites',          label: 'Unités' },
];

function SimpleSection({ endpoint, label: sectionLabel }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    api.get(`${endpoint}?page=${page}&limit=20${search ? `&search=${encodeURIComponent(search)}` : ''}`)
      .then(r => { const d = r.data; setRows(d.data ?? (Array.isArray(d) ? d : [])); })
      .catch(e => setError(e?.response?.data?.message ?? e.message))
      .finally(() => setLoading(false));
  }, [endpoint, page, search]);

  const keys = rows.length > 0 ? Object.keys(rows[0]).filter(k => !['id','deleted_at','created_at','updated_at'].includes(k)).slice(0,6) : [];

  return (
    <div className="cat-card">
      <div className="cat-toolbar">
        <div className="cat-search">
          <Search size={14} className="cat-search-icon" />
          <input className="form-control" placeholder="Rechercher…" value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <button className="btn btn-primary btn-sm"><Plus size={14} /> Ajouter</button>
      </div>
      {loading ? <div className="cat-center"><div className="spinner" /></div>
      : error ? <ErrorCard message={error} />
      : (
        <div className="table-wrap">
          <table>
            <thead><tr>{keys.map(k => <th key={k}>{k}</th>)}</tr></thead>
            <tbody>
              {rows.length === 0
                ? <tr><td colSpan={keys.length || 1} className="cat-empty">Aucun élément</td></tr>
                : rows.map((row, i) => (
                  <tr key={row.id ?? i}>
                    {keys.map(k => <td key={k}>{String(row[k] ?? '—').slice(0, 60)}</td>)}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      <div style={{ display:'flex', justifyContent:'flex-end', gap:8, marginTop:12 }}>
        <button className="btn btn-secondary btn-sm" disabled={page===1} onClick={()=>setPage(p=>p-1)}>Préc.</button>
        <span className="cat-page-label">Page {page}</span>
        <button className="btn btn-secondary btn-sm" disabled={rows.length<20} onClick={()=>setPage(p=>p+1)}>Suiv.</button>
      </div>
    </div>
  );
}

// produits/marques/conditionnements/unites → onglet spécifique dans la même page
const TAB_MAP = {
  categories: 'categories',
  familles: 'familles',
  'sous-categories': 'familles',
  produits: 'produits',
  marques: 'marques',
  conditionnements: 'conditionnements',
  unites: 'unites',
};

export default function CataloguePage({ defaultTab = 'categories' }) {
  const resolved = TAB_MAP[defaultTab] ?? (TABS.find(t => t.key === defaultTab) ? defaultTab : 'categories');
  const [tab, setTab] = useState(resolved);

  // sync quand la route change (ex: clic sidebar)
  useEffect(() => {
    const r = TAB_MAP[defaultTab] ?? (TABS.find(t => t.key === defaultTab) ? defaultTab : 'categories');
    setTab(r);
  }, [defaultTab]);

  return (
    <PageShell title="Hiérarchie Produit" tabs={TABS} activeTab={tab} onTab={setTab}>
      {tab === 'categories' && <CategoriesTab />}
      {tab === 'familles'   && <FamillesTab />}
      {!['categories','familles'].includes(tab) && (
        <SimpleSection endpoint={`/catalog/${tab}`} label={tab} />
      )}
    </PageShell>
  );
}
