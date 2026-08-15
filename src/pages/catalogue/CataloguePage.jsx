import { useState, useEffect, useCallback } from 'react';
import api from '../../api/client';
import { PageShell, ErrorCard } from '../../components/ui/PageShell';
import Modal from '../../components/ui/Modal';
import { Plus, Search, RefreshCw, Pencil, Trash2, ChevronRight } from 'lucide-react';
import './CataloguePage.css';
import '../masterdata/MasterData.css';
import '../../components/ui/Modal.css';

/* ─── helpers ─── */
const statusBadge = s =>
  s === 'active' ? <span className="badge badge-success">Actif</span>
  : <span className="badge badge-gray">{s ?? 'Inactif'}</span>;

/* ─── Famille Form ─── */
const EMPTY_FAM = { name_fr: '', name_ar: '', code: '', status: 'active', sort_order: '', description_fr: '', description_ar: '' };

function FamilleForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial ?? { ...EMPTY_FAM });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async e => {
    e.preventDefault(); setSaving(true); setError(null);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== '') fd.append(k, v); });
      if (initial?.id) await api.put(`/catalog/families/${initial.id}`, fd);
      else await api.post('/catalog/families', fd);
      onSave();
    } catch (err) { setError(err?.response?.data?.message ?? 'Erreur serveur'); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={submit}>
      {error && <div className="mf-error">{error}</div>}
      <div className="mf-grid">
        <div className="mf-field">
          <label className="mf-label">Nom français <span>*</span></label>
          <input className="form-control" value={form.name_fr} onChange={e => set('name_fr', e.target.value)} required placeholder="ex : Épicerie" />
        </div>
        <div className="mf-field mf-ar">
          <label className="mf-label">Nom arabe <span>*</span></label>
          <input className="form-control" value={form.name_ar} onChange={e => set('name_ar', e.target.value)} required placeholder="مثال: بقالة" />
        </div>
        <div className="mf-field">
          <label className="mf-label">Code <span>*</span></label>
          <input className="form-control" value={form.code} onChange={e => set('code', e.target.value.toUpperCase())} required placeholder="FAM001" />
        </div>
        <div className="mf-field">
          <label className="mf-label">Statut</label>
          <select className="form-control form-select" value={form.status} onChange={e => set('status', e.target.value)}>
            <option value="active">Actif</option>
            <option value="inactive">Inactif</option>
          </select>
        </div>
        <div className="mf-field">
          <label className="mf-label">Ordre d'affichage</label>
          <input className="form-control" type="number" min="0" value={form.sort_order} onChange={e => set('sort_order', e.target.value)} placeholder="0" />
        </div>
      </div>
      <div className="mf-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Enregistrement…' : initial?.id ? 'Mettre à jour' : 'Créer la famille'}</button>
      </div>
    </form>
  );
}

/* ─── Sous-famille Form ─── */
const EMPTY_SF = { name_fr: '', name_ar: '', code: '', status: 'active', sort_order: '', description_fr: '', description_ar: '' };

function SousFamilleForm({ initial, familleId, familleName, onSave, onCancel }) {
  const [form, setForm] = useState(initial ?? { ...EMPTY_SF });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async e => {
    e.preventDefault(); setSaving(true); setError(null);
    try {
      const payload = { ...form, family_id: familleId };
      if (form.sort_order !== '') payload.sort_order = Number(form.sort_order);
      if (initial?.id) await api.put(`/catalog/sub-categories/${initial.id}`, payload);
      else await api.post('/catalog/sub-categories', payload);
      onSave();
    } catch (err) { setError(err?.response?.data?.message ?? 'Erreur serveur'); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={submit}>
      {error && <div className="mf-error">{error}</div>}
      {familleName && (
        <div style={{ marginBottom: 12, padding: '8px 12px', background: 'var(--bg)', borderRadius: 6, fontSize: 13, color: 'var(--text-muted)' }}>
          Famille parente : <strong style={{ color: 'var(--text)' }}>{familleName}</strong>
        </div>
      )}
      <div className="mf-grid">
        <div className="mf-field">
          <label className="mf-label">Nom français <span>*</span></label>
          <input className="form-control" value={form.name_fr} onChange={e => set('name_fr', e.target.value)} required placeholder="ex : Huiles alimentaires" />
        </div>
        <div className="mf-field mf-ar">
          <label className="mf-label">Nom arabe <span>*</span></label>
          <input className="form-control" value={form.name_ar} onChange={e => set('name_ar', e.target.value)} required placeholder="مثال: زيوت غذائية" />
        </div>
        <div className="mf-field">
          <label className="mf-label">Code <span>*</span></label>
          <input className="form-control" value={form.code} onChange={e => set('code', e.target.value.toUpperCase())} required placeholder="SUB001" />
        </div>
        <div className="mf-field">
          <label className="mf-label">Statut</label>
          <select className="form-control form-select" value={form.status} onChange={e => set('status', e.target.value)}>
            <option value="active">Actif</option>
            <option value="inactive">Inactif</option>
          </select>
        </div>
        <div className="mf-field">
          <label className="mf-label">Ordre d'affichage</label>
          <input className="form-control" type="number" min="0" value={form.sort_order} onChange={e => set('sort_order', e.target.value)} placeholder="0" />
        </div>
      </div>
      <div className="mf-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Enregistrement…' : initial?.id ? 'Mettre à jour' : 'Créer la sous-famille'}</button>
      </div>
    </form>
  );
}

/* ─── Delete confirm ─── */
function DelConfirm({ label, onConfirm, onCancel, loading }) {
  return (
    <div className="del-confirm">
      <p>Supprimer <strong>{label}</strong> ?<br />
        <small style={{ color: 'var(--text-muted)' }}>Cette action est bloquée si des SKU y sont rattachés.</small>
      </p>
      <div className="mf-footer">
        <button className="btn btn-secondary" onClick={onCancel}>Annuler</button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>{loading ? 'Suppression…' : 'Supprimer'}</button>
      </div>
    </div>
  );
}

/* ─── Main Page ─── */
export default function CataloguePage() {
  /* familles */
  const [familles, setFamilles] = useState([]);
  const [famLoading, setFamLoading] = useState(true);
  const [famError, setFamError] = useState(null);
  const [famSearch, setFamSearch] = useState('');
  const [selected, setSelected] = useState(null);

  /* sous-familles */
  const [sfs, setSfs] = useState([]);
  const [sfTotal, setSfTotal] = useState(0);
  const [sfLoading, setSfLoading] = useState(false);
  const [sfError, setSfError] = useState(null);
  const [sfSearch, setSfSearch] = useState('');

  /* modals */
  const [modal, setModal] = useState(null); // 'new-fam' | 'edit-fam' | 'del-fam' | 'new-sf' | 'edit-sf' | 'del-sf'
  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  /* ─── loaders ─── */
  const loadFamilles = useCallback(() => {
    setFamLoading(true); setFamError(null);
    api.get(`/catalog/families?limit=100${famSearch ? `&search=${encodeURIComponent(famSearch)}` : ''}`)
      .then(r => {
        const d = r.data;
        const list = Array.isArray(d) ? d : (d?.data ?? d?.families ?? []);
        setFamilles(list);
        if (!selected && list.length > 0) setSelected(list[0]);
      })
      .catch(e => setFamError(e?.response?.data?.message ?? e.message))
      .finally(() => setFamLoading(false));
  }, [famSearch]); // eslint-disable-line

  const loadSfs = useCallback(() => {
    if (!selected) { setSfs([]); return; }
    setSfLoading(true); setSfError(null);
    api.get(`/catalog/sub-categories?family_id=${selected.id}&limit=100${sfSearch ? `&search=${encodeURIComponent(sfSearch)}` : ''}`)
      .then(r => {
        const d = r.data;
        const list = Array.isArray(d) ? d : (d?.data ?? []);
        setSfs(list);
        setSfTotal(d?.pagination?.total ?? list.length);
      })
      .catch(e => setSfError(e?.response?.data?.message ?? e.message))
      .finally(() => setSfLoading(false));
  }, [selected, sfSearch]);

  useEffect(() => { loadFamilles(); }, [loadFamilles]);
  useEffect(() => { loadSfs(); }, [loadSfs]);

  const close = () => { setModal(null); setTarget(null); };

  const savedFam = () => { close(); loadFamilles(); };
  const savedSf = () => { close(); loadSfs(); };

  const doDeleteFam = async () => {
    setDeleting(true);
    try {
      await api.delete(`/catalog/families/${target.id}`);
      if (selected?.id === target.id) setSelected(null);
      close(); loadFamilles();
    } catch (e) { alert(e?.response?.data?.message ?? 'Erreur'); }
    finally { setDeleting(false); }
  };

  const doDeleteSf = async () => {
    setDeleting(true);
    try { await api.delete(`/catalog/sub-categories/${target.id}`); close(); loadSfs(); }
    catch (e) { alert(e?.response?.data?.message ?? 'Erreur'); }
    finally { setDeleting(false); }
  };

  const filteredFamilles = familles.filter(f =>
    !famSearch || f.name_fr?.toLowerCase().includes(famSearch.toLowerCase()) || f.code?.toLowerCase().includes(famSearch.toLowerCase())
  );

  return (
    <PageShell
      title="Familles & Sous-familles"
      tabs={[{ key: 'hier', label: 'Hiérarchie Produit' }]}
      activeTab="hier" onTab={() => {}}
      actions={
        <button className="btn btn-primary btn-sm" onClick={() => setModal('new-fam')}>
          <Plus size={14} /> Nouvelle famille
        </button>
      }
    >
      <div className="split-layout">
        {/* ── Panneau gauche : Familles ── */}
        <div className="split-left">
          <div className="split-left__header">
            <span className="split-left__title">Familles <span style={{ color: 'var(--text-muted)', fontSize: 12, fontWeight: 400 }}>({familles.length})</span></span>
          </div>

          <div className="cat-search" style={{ marginBottom: 10 }}>
            <Search size={14} className="cat-search-icon" />
            <input
              className="form-control"
              placeholder="Rechercher…"
              value={famSearch}
              onChange={e => setFamSearch(e.target.value)}
            />
            <button className="btn btn-secondary btn-sm" style={{ marginLeft: 4 }} onClick={loadFamilles}><RefreshCw size={12} /></button>
          </div>

          {famLoading
            ? <div className="cat-center"><div className="spinner" /></div>
            : famError
              ? <ErrorCard message={famError} />
              : filteredFamilles.length === 0
                ? <div className="cat-empty" style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>Aucune famille</div>
                : filteredFamilles.map(f => (
                  <div
                    key={f.id}
                    className={`famille-card${selected?.id === f.id ? ' famille-card--selected' : ''}`}
                    onClick={() => setSelected(f)}
                  >
                    <div className="famille-card__actions">
                      <button className="famille-card__btn" onClick={e => { e.stopPropagation(); setTarget(f); setModal('edit-fam'); }} title="Modifier">
                        <Pencil size={13} />
                      </button>
                      <button className="famille-card__btn famille-card__btn--danger" onClick={e => { e.stopPropagation(); setTarget(f); setModal('del-fam'); }} title="Supprimer">
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <div className="famille-card__name">{f.name_fr || '—'}</div>
                    {f.name_ar && <div className="famille-card__name-ar">{f.name_ar}</div>}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                      <code className="famille-card__code">{f.code || '—'}</code>
                      {selected?.id === f.id && <ChevronRight size={12} style={{ color: 'var(--primary)', marginLeft: 'auto' }} />}
                    </div>
                    {statusBadge(f.status)}
                  </div>
                ))
          }
        </div>

        {/* ── Panneau droit : Sous-familles ── */}
        <div className="split-right">
          <div className="split-right__header">
            <div>
              <span className="split-left__title">
                {selected ? <>Sous-familles de <em>{selected.name_fr}</em></> : 'Sous-familles'}
              </span>
              {sfTotal > 0 && <span style={{ color: 'var(--text-muted)', fontSize: 12, marginLeft: 6 }}>({sfTotal})</span>}
            </div>
            {selected && (
              <button className="btn btn-primary btn-sm" onClick={() => setModal('new-sf')}>
                <Plus size={13} /> Nouvelle sous-famille
              </button>
            )}
          </div>

          {selected && (
            <div className="cat-search" style={{ marginBottom: 10 }}>
              <Search size={14} className="cat-search-icon" />
              <input
                className="form-control"
                placeholder="Rechercher une sous-famille…"
                value={sfSearch}
                onChange={e => setSfSearch(e.target.value)}
              />
            </div>
          )}

          {!selected
            ? <div className="cat-empty" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>← Sélectionnez une famille</div>
            : sfLoading
              ? <div className="cat-center"><div className="spinner" /></div>
              : sfError
                ? <ErrorCard message={sfError} />
                : sfs.length === 0
                  ? <div className="cat-empty" style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>Aucune sous-famille pour cette famille</div>
                  : (
                    <div className="sf-grid">
                      {sfs.map(sf => (
                        <div key={sf.id} className="sf-card">
                          <div className="sf-card__header">
                            <div>
                              <div className="sf-card__name">{sf.name_fr || '—'}</div>
                              {sf.name_ar && <div className="sf-card__name-ar">{sf.name_ar}</div>}
                            </div>
                            <div style={{ display: 'flex', gap: 4, alignItems: 'flex-start' }}>
                              <code className="cat-code">{sf.code || '—'}</code>
                            </div>
                          </div>
                          <div className="sf-card__footer">
                            <span className="sf-card__sku">{sf._count?.skus ?? sf._count?.articles ?? sf.sku_count ?? 0} SKU</span>
                            {statusBadge(sf.status)}
                            <div style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
                              <button className="btn btn-secondary btn-sm" onClick={() => { setTarget(sf); setModal('edit-sf'); }}><Pencil size={12} /></button>
                              <button className="btn btn-danger btn-sm" onClick={() => { setTarget(sf); setModal('del-sf'); }}><Trash2 size={12} /></button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
          }
        </div>
      </div>

      {/* ── Modals Famille ── */}
      <Modal open={modal === 'new-fam'} title="Nouvelle famille" onClose={close}>
        <FamilleForm onSave={savedFam} onCancel={close} />
      </Modal>
      <Modal open={modal === 'edit-fam'} title="Modifier la famille" onClose={close}>
        {target && <FamilleForm initial={target} onSave={savedFam} onCancel={close} />}
      </Modal>
      <Modal open={modal === 'del-fam'} title="Supprimer la famille" onClose={close} width={440}>
        {target && <DelConfirm label={target.name_fr} onConfirm={doDeleteFam} onCancel={close} loading={deleting} />}
      </Modal>

      {/* ── Modals Sous-famille ── */}
      <Modal open={modal === 'new-sf'} title={`Nouvelle sous-famille — ${selected?.name_fr ?? ''}`} onClose={close}>
        {selected && <SousFamilleForm familleId={selected.id} familleName={selected.name_fr} onSave={savedSf} onCancel={close} />}
      </Modal>
      <Modal open={modal === 'edit-sf'} title="Modifier la sous-famille" onClose={close}>
        {target && selected && <SousFamilleForm initial={target} familleId={selected.id} familleName={selected.name_fr} onSave={savedSf} onCancel={close} />}
      </Modal>
      <Modal open={modal === 'del-sf'} title="Supprimer la sous-famille" onClose={close} width={440}>
        {target && <DelConfirm label={target.name_fr} onConfirm={doDeleteSf} onCancel={close} loading={deleting} />}
      </Modal>
    </PageShell>
  );
}
