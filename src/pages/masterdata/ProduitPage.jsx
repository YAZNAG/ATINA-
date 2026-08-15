import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../../api/client';
import { PageShell, ErrorCard } from '../../components/ui/PageShell';
import Modal from '../../components/ui/Modal';
import {
  Plus, Search, Pencil, Trash2, RefreshCw, ArrowLeft,
  ImageOff, Upload, Star, X, ToggleLeft, ToggleRight,
  ChevronDown, Package
} from 'lucide-react';
import './MasterData.css';
import './ProduitPage.css';
import '../../components/ui/Modal.css';

/* ─── helpers ─── */
const STATUTS = [
  { value: 'draft',    label: 'Brouillon',  cls: 'badge-gray' },
  { value: 'active',   label: 'Actif',      cls: 'badge-success' },
  { value: 'inactive', label: 'Inactif',    cls: 'badge-warning' },
  { value: 'archived', label: 'Archivé',    cls: 'badge-gray' },
];
const badgeStatut = s => {
  const st = STATUTS.find(x => x.value === s) ?? { label: s ?? '—', cls: 'badge-gray' };
  return <span className={`badge ${st.cls}`}>{st.label}</span>;
};

const EMPTY_SKU = {
  sku_code: '', ean13: '', name_fr: '', name_ar: '',
  brand_id: '', family_id: '', subfamily_id: '', category_id: '',
  unit_sale_id: '', unit_purchase_id: '', coeff: '1',
  vat_rate: '20', weight_g: '', volume_ml: '',
  status: 'draft', conservation_type_id: '',
  description_fr: '', description_ar: '',
};

/* ─── SKU Form (Infos tab) ─── */
function SkuForm({ initial, refs, onSave, onCancel }) {
  const [form, setForm] = useState(initial ? { ...EMPTY_SKU, ...initial,
    brand_id: initial.brand_id ?? initial.brand?.id ?? '',
    family_id: initial.family_id ?? initial.family?.id ?? '',
    subfamily_id: initial.subfamily_id ?? initial.subfamily?.id ?? '',
    category_id: initial.category_id ?? initial.category?.id ?? '',
    unit_sale_id: initial.unit_sale_id ?? initial.unit_sale?.id ?? '',
    unit_purchase_id: initial.unit_purchase_id ?? initial.unit_purchase?.id ?? '',
    conservation_type_id: initial.conservation_type_id ?? initial.conservation_type?.id ?? '',
  } : { ...EMPTY_SKU });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // filter subfamilies by selected family
  const subfams = refs.subfamilies.filter(sf =>
    !form.family_id || String(sf.family_id) === String(form.family_id)
  );

  const submit = async e => {
    e.preventDefault(); setSaving(true); setError(null);
    try {
      const payload = { ...form };
      ['brand_id','family_id','subfamily_id','category_id','unit_sale_id','unit_purchase_id','conservation_type_id'].forEach(k => {
        if (payload[k] === '') payload[k] = null;
        else if (payload[k]) payload[k] = isNaN(Number(payload[k])) ? payload[k] : Number(payload[k]);
      });
      ['coeff','vat_rate'].forEach(k => { if (payload[k] !== '') payload[k] = Number(payload[k]); });
      ['weight_g','volume_ml'].forEach(k => { payload[k] = payload[k] !== '' ? Number(payload[k]) : null; });
      if (initial?.id) await api.put(`/catalog/skus/${initial.id}`, payload);
      else await api.post('/catalog/skus', payload);
      onSave();
    } catch (err) { setError(err?.response?.data?.message ?? 'Erreur serveur'); }
    finally { setSaving(false); }
  };

  const F = ({ label, children, full, ar }) => (
    <div className={`mf-field${full ? ' mf-full' : ''}${ar ? ' mf-ar' : ''}`}>
      <label className="mf-label">{label}</label>
      {children}
    </div>
  );
  const inp = (k, opts = {}) => (
    <input className="form-control" value={form[k]} onChange={e => set(k, e.target.value)} {...opts} />
  );
  const sel = (k, options, placeholder = '— Sélectionner —') => (
    <select className="form-control form-select" value={form[k]} onChange={e => set(k, e.target.value)}>
      <option value="">{placeholder}</option>
      {options.map(o => <option key={o.id} value={o.id}>{o.name_fr}{o.code ? ` (${o.code})` : ''}</option>)}
    </select>
  );

  return (
    <form onSubmit={submit}>
      {error && <div className="mf-error">{error}</div>}
      <div className="mf-grid">
        <F label="Code SKU *"><input className="form-control" value={form.sku_code} onChange={e=>set('sku_code',e.target.value.toUpperCase())} required placeholder="SKU001"/></F>
        <F label="EAN-13">{inp('ean13',{placeholder:'3700000000000',maxLength:13})}</F>
        <F label="Nom français *">{inp('name_fr',{required:true,placeholder:'ex : Huile d\'olive 1L'})}</F>
        <F label="Nom arabe *" ar>{inp('name_ar',{required:true,placeholder:'مثال: زيت زيتون 1 لتر'})}</F>
        <F label="Marque">{sel('brand_id', refs.brands)}</F>
        <F label="Statut">
          <select className="form-control form-select" value={form.status} onChange={e=>set('status',e.target.value)}>
            {STATUTS.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </F>
        <F label="Famille">
          {sel('family_id', refs.families)}
        </F>
        <F label="Sous-famille">
          <select className="form-control form-select" value={form.subfamily_id} onChange={e=>set('subfamily_id',e.target.value)}>
            <option value="">— Sélectionner —</option>
            {subfams.map(o=><option key={o.id} value={o.id}>{o.name_fr} ({o.code})</option>)}
          </select>
        </F>
        <F label="Catégorie *">{sel('category_id', refs.categories)}</F>
        <F label="Type conservation">{sel('conservation_type_id', refs.conservations)}</F>
        <F label="Unité de vente">{sel('unit_sale_id', refs.units)}</F>
        <F label="Unité d'achat">{sel('unit_purchase_id', refs.units)}</F>
        <F label="Coefficient (achat → vente)">{inp('coeff',{type:'number',min:'0',step:'0.0001'})}</F>
        <F label="TVA (%)">{inp('vat_rate',{type:'number',min:'0',max:'100',step:'0.01'})}</F>
        <F label="Poids (g)">{inp('weight_g',{type:'number',min:'0',placeholder:'500'})}</F>
        <F label="Volume (mL)">{inp('volume_ml',{type:'number',min:'0',placeholder:'1000'})}</F>
        <F label="Description FR" full>
          <textarea className="form-control" rows={2} value={form.description_fr} onChange={e=>set('description_fr',e.target.value)}/>
        </F>
        <F label="Description AR" full ar>
          <textarea className="form-control" rows={2} value={form.description_ar} onChange={e=>set('description_ar',e.target.value)}/>
        </F>
      </div>
      <div className="mf-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Enregistrement…' : initial?.id ? 'Mettre à jour' : 'Créer le SKU'}
        </button>
      </div>
    </form>
  );
}

/* ─── Images Tab ─── */
function ImagesTab({ skuId }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  const load = useCallback(() => {
    setLoading(true);
    api.get(`/catalog/skus/${skuId}/images`)
      .then(r => { setImages(r.data?.data ?? r.data ?? []); setUnavailable(false); })
      .catch(e => { if (e?.response?.status === 404) setUnavailable(true); })
      .finally(() => setLoading(false));
  }, [skuId]);

  useEffect(() => { load(); }, [load]);

  const upload = async e => {
    const file = e.target.files[0]; if (!file) return;
    setUploading(true);
    const fd = new FormData(); fd.append('image', file);
    try { await api.post(`/catalog/skus/${skuId}/images`, fd); load(); }
    catch(err) { alert(err?.response?.data?.message ?? 'Erreur upload'); }
    finally { setUploading(false); fileRef.current.value = ''; }
  };

  const setPrimary = async id => {
    try { await api.patch(`/catalog/skus/${skuId}/images/${id}/primary`); load(); }
    catch(e) { alert(e?.response?.data?.message ?? 'Erreur'); }
  };

  const del = async id => {
    if (!confirm('Supprimer cette image ?')) return;
    try { await api.delete(`/catalog/skus/${skuId}/images/${id}`); load(); }
    catch(e) { alert(e?.response?.data?.message ?? 'Erreur'); }
  };

  if (unavailable) return (
    <div className="sku-unavailable">
      <ImageOff size={32}/><p>Gestion des images non disponible sur ce serveur.</p>
    </div>
  );

  return (
    <div className="sku-images-tab">
      <div className="sku-img-toolbar">
        <button className="btn btn-primary btn-sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
          <Upload size={14}/> {uploading ? 'Upload…' : 'Ajouter une image'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" style={{display:'none'}} onChange={upload}/>
      </div>
      {loading ? <div className="sku-loading"><div className="spinner"/></div>
      : images.length === 0 ? <div className="sku-unavailable"><ImageOff size={28}/><p>Aucune image</p></div>
      : (
        <div className="sku-img-grid">
          {images.map(img => (
            <div key={img.id} className={`sku-img-card${img.is_primary ? ' sku-img-primary' : ''}`}>
              <img src={img.url} alt={img.alt_fr ?? ''} />
              {img.is_primary && <span className="sku-img-badge"><Star size={10}/> Principale</span>}
              <div className="sku-img-actions">
                {!img.is_primary && <button className="btn btn-secondary btn-sm" onClick={() => setPrimary(img.id)} title="Définir comme principale"><Star size={12}/></button>}
                <button className="btn btn-danger btn-sm" onClick={() => del(img.id)} title="Supprimer"><X size={12}/></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Vendabilité & Prix Tab ─── */
function VendabiliteTab({ skuId }) {
  const [rules, setRules] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [saving, setSaving] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.get(`/catalog/skus/${skuId}/selling-rules`).catch(e => ({ error: e })),
      api.get('/nodes?all=true').catch(() => ({ data: { data: [] } })),
    ]).then(([rr, rn]) => {
      if (rr.error) { if (rr.error?.response?.status === 404) setUnavailable(true); }
      else { setRules(rr.data?.data ?? rr.data ?? []); setUnavailable(false); }
      setNodes(rn.data?.data ?? []);
    }).finally(() => setLoading(false));
  }, [skuId]);

  useEffect(() => { load(); }, [load]);

  const toggle = async (nodeId, current) => {
    setSaving(nodeId);
    try {
      const existing = rules.find(r => r.node_id === nodeId);
      if (existing) await api.put(`/catalog/skus/${skuId}/selling-rules/${nodeId}`, { is_sellable: !current, price: existing.price ?? 0 });
      else await api.post(`/catalog/skus/${skuId}/selling-rules`, { node_id: nodeId, is_sellable: true, price: 0 });
      load();
    } catch(e) { alert(e?.response?.data?.message ?? 'Erreur'); }
    finally { setSaving(null); }
  };

  const setPrice = async (nodeId, price) => {
    setSaving(nodeId);
    try {
      const existing = rules.find(r => r.node_id === nodeId);
      if (existing) await api.put(`/catalog/skus/${skuId}/selling-rules/${nodeId}`, { ...existing, price: Number(price) });
      else await api.post(`/catalog/skus/${skuId}/selling-rules`, { node_id: nodeId, is_sellable: false, price: Number(price) });
      load();
    } catch(e) { alert(e?.response?.data?.message ?? 'Erreur'); }
    finally { setSaving(null); }
  };

  if (unavailable) return (
    <div className="sku-unavailable">
      <Package size={32}/><p>Gestion des prix par node non disponible sur ce serveur.</p>
    </div>
  );

  if (loading) return <div className="sku-loading"><div className="spinner"/></div>;

  const rulesMap = Object.fromEntries(rules.map(r => [r.node_id, r]));

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Node</th><th>Type</th><th>Vendable</th><th>Prix (MAD)</th></tr>
        </thead>
        <tbody>
          {nodes.length === 0
            ? <tr><td colSpan={4} className="md-empty">Aucun node</td></tr>
            : nodes.map(n => {
              const rule = rulesMap[n.id];
              const sellable = rule?.is_sellable ?? false;
              const price = rule?.price ?? '';
              return (
                <tr key={n.id}>
                  <td style={{fontWeight:600}}>{n.name_fr}</td>
                  <td><span className="badge badge-gray">{n.node_type?.name_fr ?? '—'}</span></td>
                  <td>
                    <button
                      onClick={() => toggle(n.id, sellable)}
                      disabled={saving === n.id}
                      style={{background:'none',border:'none',cursor:'pointer',padding:0,display:'flex',alignItems:'center',gap:4}}
                    >
                      {sellable
                        ? <ToggleRight size={22} style={{color:'var(--success)'}}/>
                        : <ToggleLeft size={22} style={{color:'var(--text-muted)'}}/>}
                      <span className={`badge ${sellable ? 'badge-success' : 'badge-gray'}`}>{sellable ? 'Oui' : 'Non'}</span>
                    </button>
                  </td>
                  <td>
                    <div style={{display:'flex',gap:6,alignItems:'center'}}>
                      <input
                        type="number" min="0" step="0.01"
                        defaultValue={price}
                        onBlur={e => { if (e.target.value !== String(price)) setPrice(n.id, e.target.value); }}
                        className="form-control"
                        style={{width:100}}
                        placeholder="0.00"
                      />
                      {saving === n.id && <div className="spinner" style={{width:14,height:14}}/>}
                    </div>
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  );
}

/* ─── Prix fournisseurs Tab ─── */
function FournisseursTab({ skuId }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    api.get(`/catalog/skus/${skuId}/supplier-prices`)
      .then(r => setRows(r.data?.data ?? r.data ?? []))
      .catch(e => { if (e?.response?.status === 404) setUnavailable(true); })
      .finally(() => setLoading(false));
  }, [skuId]);

  if (unavailable) return (
    <div className="sku-unavailable">
      <Package size={32}/><p>Prix fournisseurs non disponibles sur ce serveur.</p>
    </div>
  );
  if (loading) return <div className="sku-loading"><div className="spinner"/></div>;

  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Fournisseur</th><th>Prix achat</th><th>Conditions</th><th>Mise à jour</th></tr></thead>
        <tbody>
          {rows.length === 0
            ? <tr><td colSpan={4} className="md-empty">Aucun prix fournisseur</td></tr>
            : rows.map(r => (
              <tr key={r.id}>
                <td>{r.supplier?.name ?? '—'}</td>
                <td style={{fontWeight:600}}>{r.price != null ? `${r.price} MAD` : '—'}</td>
                <td>{r.conditions ?? '—'}</td>
                <td style={{color:'var(--text-muted)',fontSize:12}}>{r.updated_at ? new Date(r.updated_at).toLocaleDateString('fr-FR') : '—'}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─── Fiche SKU ─── */
function FicheSku({ sku, refs, onBack, onDeleted }) {
  const [tab, setTab] = useState('infos');
  const [editing, setEditing] = useState(!sku.id);
  const [current, setCurrent] = useState(sku);
  const [delModal, setDelModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const TABS = [
    { key: 'infos',   label: 'Infos' },
    { key: 'images',  label: 'Images' },
    { key: 'prix',    label: 'Vendabilité & Prix' },
    { key: 'fournisseurs', label: 'Prix fournisseurs' },
  ];

  const saved = async () => {
    if (!current.id) { onBack(); return; }
    const r = await api.get(`/catalog/skus/${current.id}`).catch(() => null);
    if (r) setCurrent(r.data?.data ?? r.data ?? current);
    setEditing(false);
  };

  const doDelete = async () => {
    setDeleting(true);
    try { await api.delete(`/catalog/skus/${current.id}`); onDeleted(); }
    catch(e) { alert(e?.response?.data?.message ?? 'Erreur'); }
    finally { setDeleting(false); }
  };

  const toggleStatus = async () => {
    const next = current.status === 'active' ? 'inactive' : 'active';
    try {
      await api.put(`/catalog/skus/${current.id}`, { ...current, status: next });
      setCurrent(c => ({ ...c, status: next }));
    } catch(e) { alert(e?.response?.data?.message ?? 'Erreur'); }
  };

  return (
    <div className="sku-fiche">
      {/* Header */}
      <div className="sku-fiche-header">
        <button className="btn btn-secondary btn-sm" onClick={onBack}><ArrowLeft size={14}/> Retour</button>
        <div className="sku-fiche-title">
          <span className="md-code">{current.sku_code || 'Nouveau SKU'}</span>
          <strong>{current.name_fr || '—'}</strong>
          {current.id && badgeStatut(current.status)}
        </div>
        <div style={{display:'flex',gap:8}}>
          {current.id && (
            <>
              <button className="btn btn-secondary btn-sm" onClick={toggleStatus}>
                {current.status === 'active' ? <><ToggleRight size={14}/> Désactiver</> : <><ToggleLeft size={14}/> Activer</>}
              </button>
              <button className="btn btn-danger btn-sm" onClick={() => setDelModal(true)}><Trash2 size={14}/> Supprimer</button>
            </>
          )}
          {!editing && <button className="btn btn-primary btn-sm" onClick={() => setEditing(true)}><Pencil size={14}/> Modifier</button>}
        </div>
      </div>

      {/* Tabs */}
      <div className="sku-fiche-tabs">
        {TABS.map(t => (
          <button key={t.key} className={`sku-tab-btn${tab===t.key?' active':''}`} onClick={() => { setTab(t.key); setEditing(false); }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="sku-fiche-body">
        {tab === 'infos' && (
          editing
            ? <SkuForm initial={current.id ? current : null} refs={refs} onSave={saved} onCancel={() => { if (!current.id) onBack(); else setEditing(false); }}/>
            : <SkuReadonly sku={current} refs={refs}/>
        )}
        {tab === 'images' && current.id && <ImagesTab skuId={current.id}/>}
        {tab === 'prix' && current.id && <VendabiliteTab skuId={current.id}/>}
        {tab === 'fournisseurs' && current.id && <FournisseursTab skuId={current.id}/>}
        {!current.id && tab !== 'infos' && (
          <div className="sku-unavailable"><p>Enregistrez d'abord le SKU pour accéder à cet onglet.</p></div>
        )}
      </div>

      {/* Delete confirm */}
      <Modal open={delModal} title="Supprimer le SKU" onClose={() => setDelModal(false)} width={440}>
        <div className="del-confirm">
          <p>Supprimer <strong>{current.sku_code} – {current.name_fr}</strong> ?<br/>
          <small style={{color:'var(--text-muted)'}}>Cette action est irréversible si aucun article ne le référence.</small></p>
          <div className="mf-footer">
            <button className="btn btn-secondary" onClick={() => setDelModal(false)}>Annuler</button>
            <button className="btn btn-danger" onClick={doDelete} disabled={deleting}>{deleting ? 'Suppression…' : 'Supprimer'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ─── Fiche readonly view ─── */
function SkuReadonly({ sku, refs }) {
  const brand = refs.brands.find(b => String(b.id) === String(sku.brand_id));
  const family = refs.families.find(f => String(f.id) === String(sku.family_id));
  const subfam = refs.subfamilies.find(sf => String(sf.id) === String(sku.subfamily_id));
  const cat = refs.categories.find(c => String(c.id) === String(sku.category_id));
  const unitSale = refs.units.find(u => String(u.id) === String(sku.unit_sale_id));
  const unitPur = refs.units.find(u => String(u.id) === String(sku.unit_purchase_id));
  const cons = refs.conservations.find(c => String(c.id) === String(sku.conservation_type_id));

  const Row = ({ label, value }) => value ? (
    <div className="sku-info-row"><span className="sku-info-label">{label}</span><span>{value}</span></div>
  ) : null;

  return (
    <div className="sku-info-grid">
      <div className="sku-info-section">
        <h4>Identification</h4>
        <Row label="Code SKU" value={<code className="md-code">{sku.sku_code}</code>}/>
        <Row label="EAN-13" value={sku.ean13}/>
        <Row label="Nom FR" value={sku.name_fr}/>
        <Row label="Nom AR" value={<span dir="rtl">{sku.name_ar}</span>}/>
        <Row label="Statut" value={badgeStatut(sku.status)}/>
      </div>
      <div className="sku-info-section">
        <h4>Classification</h4>
        <Row label="Marque" value={sku.brand?.name_fr ?? brand?.name_fr}/>
        <Row label="Famille" value={sku.family?.name_fr ?? family?.name_fr}/>
        <Row label="Sous-famille" value={sku.subfamily?.name_fr ?? subfam?.name_fr}/>
        <Row label="Catégorie" value={sku.category?.name_fr ?? cat?.name_fr}/>
      </div>
      <div className="sku-info-section">
        <h4>Unités & Mesures</h4>
        <Row label="Unité vente" value={sku.unit_sale?.name_fr ?? unitSale?.name_fr}/>
        <Row label="Unité achat" value={sku.unit_purchase?.name_fr ?? unitPur?.name_fr}/>
        <Row label="Coeff." value={sku.coeff}/>
        <Row label="TVA" value={sku.vat_rate != null ? `${sku.vat_rate} %` : null}/>
        <Row label="Poids" value={sku.weight_g != null ? `${sku.weight_g} g` : null}/>
        <Row label="Volume" value={sku.volume_ml != null ? `${sku.volume_ml} mL` : null}/>
        <Row label="Conservation" value={sku.conservation_type?.name_fr ?? cons?.name_fr}/>
      </div>
      {(sku.description_fr || sku.description_ar) && (
        <div className="sku-info-section" style={{gridColumn:'1/-1'}}>
          <h4>Description</h4>
          {sku.description_fr && <p>{sku.description_fr}</p>}
          {sku.description_ar && <p dir="rtl" style={{fontFamily:'inherit'}}>{sku.description_ar}</p>}
        </div>
      )}
    </div>
  );
}

/* ─── Main Page ─── */
export default function ProduitPage() {
  const [mode, setMode] = useState('list');
  const [selectedSku, setSelectedSku] = useState(null);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ brand_id: '', family_id: '', category_id: '', status: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [refs, setRefs] = useState({ brands: [], families: [], subfamilies: [], categories: [], units: [], conservations: [] });

  // load reference data once
  useEffect(() => {
    Promise.all([
      api.get('/catalog/brands?all=true').catch(() => ({ data: { data: [] } })),
      api.get('/catalog/families?all=true').catch(() => ({ data: { data: [] } })),
      api.get('/catalog/sub-categories?all=true').catch(() => ({ data: { data: [] } })),
      api.get('/catalog/categories?all=true').catch(() => ({ data: { data: [] } })),
      api.get('/catalog/units?status=all&limit=1000').catch(() => ({ data: { data: [] } })),
      api.get('/catalog/conservation-types?limit=100').catch(() => ({ data: { data: [] } })),
    ]).then(([rb, rf, rsf, rc, ru, rcons]) => {
      const toArr = d => Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : [];
      setRefs({
        brands: toArr(rb.data),
        families: toArr(rf.data),
        subfamilies: toArr(rsf.data),
        categories: toArr(rc.data),
        units: toArr(ru.data),
        conservations: toArr(rcons.data),
      });
    });
  }, []);

  const load = useCallback(() => {
    setLoading(true); setError(null);
    const params = new URLSearchParams({ page, limit: 20 });
    if (search) params.set('search', search);
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    api.get(`/catalog/skus?${params}`)
      .then(r => { const d = r.data; setRows(d.data ?? []); setTotal(d.pagination?.total ?? d.total ?? 0); })
      .catch(e => setError(e?.response?.data?.message ?? e.message))
      .finally(() => setLoading(false));
  }, [page, search, filters]);

  useEffect(() => { if (mode === 'list') load(); }, [load, mode]);

  const openSku = sku => { setSelectedSku(sku); setMode('fiche'); };
  const openNew = () => { setSelectedSku({}); setMode('fiche'); };
  const backToList = () => { setMode('list'); setSelectedSku(null); load(); };

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v }));

  if (mode === 'fiche') {
    return (
      <div style={{ padding: '24px', height: '100%', overflowY: 'auto' }}>
        <FicheSku
          sku={selectedSku}
          refs={refs}
          onBack={backToList}
          onDeleted={backToList}
        />
      </div>
    );
  }

  return (
    <PageShell
      title="Produits (SKU)"
      tabs={[{ key: 'list', label: 'Liste SKUs' }]}
      activeTab="list" onTab={() => {}}
      actions={
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowFilters(s => !s)}>
            <ChevronDown size={14}/> Filtres
          </button>
          <button className="btn btn-primary btn-sm" onClick={openNew}>
            <Plus size={14}/> Nouveau SKU
          </button>
        </div>
      }
    >
      <div className="card">
        {/* Toolbar */}
        <div className="md-toolbar">
          <div className="md-search">
            <Search size={14} className="md-search-icon"/>
            <input className="form-control" placeholder="Rechercher un SKU…" value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}/>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={load}><RefreshCw size={14}/></button>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="sku-filters">
            <select className="form-control form-select" value={filters.brand_id} onChange={e => setFilter('brand_id', e.target.value)}>
              <option value="">Toutes marques</option>
              {refs.brands.map(b => <option key={b.id} value={b.id}>{b.name_fr}</option>)}
            </select>
            <select className="form-control form-select" value={filters.family_id} onChange={e => setFilter('family_id', e.target.value)}>
              <option value="">Toutes familles</option>
              {refs.families.map(f => <option key={f.id} value={f.id}>{f.name_fr}</option>)}
            </select>
            <select className="form-control form-select" value={filters.category_id} onChange={e => setFilter('category_id', e.target.value)}>
              <option value="">Toutes catégories</option>
              {refs.categories.map(c => <option key={c.id} value={c.id}>{c.name_fr}</option>)}
            </select>
            <select className="form-control form-select" value={filters.status} onChange={e => setFilter('status', e.target.value)}>
              <option value="">Tous statuts</option>
              {STATUTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        )}

        {/* Table */}
        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner"/></div>
        : error ? <ErrorCard message={error}/>
        : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Code</th><th>Nom FR</th><th>Nom AR</th>
                    <th>Marque</th><th>Famille</th><th>Catégorie</th>
                    <th>Statut</th><th>Images</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0
                    ? <tr><td colSpan={9} className="md-empty">Aucun SKU trouvé</td></tr>
                    : rows.map(r => (
                      <tr key={r.id} style={{ cursor: 'pointer' }} onClick={() => openSku(r)}>
                        <td><code className="md-code">{r.sku_code ?? '—'}</code></td>
                        <td style={{ fontWeight: 600 }}>{r.name_fr ?? '—'}</td>
                        <td className="md-ar">{r.name_ar ?? '—'}</td>
                        <td>{r.brand?.name_fr ?? '—'}</td>
                        <td>{r.family?.name_fr ?? '—'}</td>
                        <td>{r.category?.name_fr ?? '—'}</td>
                        <td>{badgeStatut(r.status)}</td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                          {r._count?.images ?? 0} img
                        </td>
                        <td onClick={e => e.stopPropagation()}>
                          <div className="md-actions">
                            <button className="btn btn-secondary btn-sm" onClick={() => openSku(r)}><Pencil size={13}/></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="md-pagination">
              <span>{total} SKU(s)</span>
              <div className="flex gap-2">
                <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Préc.</button>
                <span style={{ lineHeight: '30px' }}>Page {page}</span>
                <button className="btn btn-secondary btn-sm" disabled={rows.length < 20} onClick={() => setPage(p => p + 1)}>Suiv.</button>
              </div>
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}
