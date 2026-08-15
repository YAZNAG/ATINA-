import { useState, useEffect, useCallback } from 'react';
import api from '../../api/client';
import { PageShell, ErrorCard } from '../../components/ui/PageShell';
import Modal from '../../components/ui/Modal';
import { Plus, Search, Pencil, Trash2, RefreshCw, ToggleLeft, ToggleRight } from 'lucide-react';
import './MasterData.css';
import '../../components/ui/Modal.css';

const EMPTY = { name_fr:'', name_ar:'', code:'', short_name_fr:'', short_name_ar:'' };

function UniteForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial ?? EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const submit = async e => {
    e.preventDefault(); setSaving(true); setError(null);
    try {
      if (initial?.id) await api.put(`/catalog/units/${initial.id}`, form);
      else await api.post('/catalog/units', form);
      onSave();
    } catch(err) { setError(err?.response?.data?.message??'Erreur serveur'); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={submit}>
      {error && <div className="mf-error">{error}</div>}
      <div className="mf-grid">
        <div className="mf-field">
          <label className="mf-label">Nom français <span>*</span></label>
          <input className="form-control" value={form.name_fr} onChange={e=>set('name_fr',e.target.value)} required placeholder="ex : Kilogramme"/>
        </div>
        <div className="mf-field mf-ar">
          <label className="mf-label">Nom arabe <span>*</span></label>
          <input className="form-control" value={form.name_ar} onChange={e=>set('name_ar',e.target.value)} required placeholder="مثال: كيلوغرام"/>
        </div>
        <div className="mf-field">
          <label className="mf-label">Code <span>*</span></label>
          <input className="form-control" value={form.code} onChange={e=>set('code',e.target.value.toUpperCase())} required placeholder="KG"/>
        </div>
        <div className="mf-field">
          <label className="mf-label">Abréviation FR</label>
          <input className="form-control" value={form.short_name_fr} onChange={e=>set('short_name_fr',e.target.value)} placeholder="kg"/>
        </div>
        <div className="mf-field mf-ar">
          <label className="mf-label">Abréviation AR</label>
          <input className="form-control" value={form.short_name_ar} onChange={e=>set('short_name_ar',e.target.value)} placeholder="كغ"/>
        </div>
      </div>
      <div className="mf-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Enregistrement…':initial?.id?'Mettre à jour':'Créer l\'unité'}</button>
      </div>
    </form>
  );
}

function DeleteConfirm({ item, onConfirm, onCancel, loading }) {
  return (
    <div className="del-confirm">
      <p>Supprimer l'unité <strong>{item?.name_fr}</strong> ?</p>
      <div className="mf-footer">
        <button className="btn btn-secondary" onClick={onCancel}>Annuler</button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>{loading?'Suppression…':'Supprimer'}</button>
      </div>
    </div>
  );
}

export default function UnitePage() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    setLoading(true); setError(null);
    api.get(`/catalog/units?page=${page}&limit=20${search?`&search=${encodeURIComponent(search)}`:''}&status=all`)
      .then(r=>{ const d=r.data; setRows(d.data??[]); setTotal(d.total??d.pagination?.total??0); })
      .catch(e=>setError(e?.response?.data?.message??e.message))
      .finally(()=>setLoading(false));
  }, [page, search]);

  useEffect(()=>{ load(); }, [load]);

  const close = () => { setModal(null); setTarget(null); };
  const saved = () => { close(); load(); };

  const doDelete = async () => {
    setDeleting(true);
    try { await api.delete(`/catalog/units/${target.id}`); saved(); }
    catch(e){ alert(e?.response?.data?.message??'Erreur'); }
    finally { setDeleting(false); }
  };

  const toggleStatus = async (row) => {
    try {
      await api.patch(`/catalog/units/${row.id}/toggle-status`);
      load();
    } catch(e){ alert(e?.response?.data?.message??'Erreur'); }
  };

  const statusBadge = s => s==='active'
    ? <span className="badge badge-success">Actif</span>
    : <span className="badge badge-gray">Inactif</span>;

  return (
    <PageShell
      title="Unités de mesure"
      tabs={[{key:'list',label:'Liste des unités'}]}
      activeTab="list" onTab={()=>{}}
      actions={<button className="btn btn-primary btn-sm" onClick={()=>setModal('create')}><Plus size={14}/> Nouvelle unité</button>}
    >
      <div className="card">
        <div className="md-toolbar">
          <div className="md-search">
            <Search size={14} className="md-search-icon"/>
            <input className="form-control" placeholder="Rechercher une unité…" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={load}><RefreshCw size={14}/></button>
        </div>

        {loading ? <div style={{display:'flex',justifyContent:'center',padding:40}}><div className="spinner"/></div>
        : error ? <ErrorCard message={error}/>
        : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Nom FR</th><th>Nom AR</th><th>Code</th><th>Abrév. FR</th><th>Abrév. AR</th><th>Statut</th><th></th></tr>
                </thead>
                <tbody>
                  {rows.length===0
                    ? <tr><td colSpan={7} className="md-empty">Aucune unité</td></tr>
                    : rows.map(r=>(
                      <tr key={r.id}>
                        <td style={{fontWeight:600}}>{r.name_fr}</td>
                        <td className="md-ar">{r.name_ar}</td>
                        <td><code className="md-code">{r.code}</code></td>
                        <td>{r.short_name_fr||'—'}</td>
                        <td className="md-ar">{r.short_name_ar||'—'}</td>
                        <td>
                          <button
                            onClick={()=>toggleStatus(r)}
                            style={{background:'none',border:'none',cursor:'pointer',padding:0,display:'flex',alignItems:'center',gap:4}}
                            title="Changer le statut"
                          >
                            {r.status==='active'
                              ? <ToggleRight size={22} style={{color:'var(--success)'}}/>
                              : <ToggleLeft size={22} style={{color:'var(--text-muted)'}}/>
                            }
                            {statusBadge(r.status)}
                          </button>
                        </td>
                        <td>
                          <div className="md-actions">
                            <button className="btn btn-secondary btn-sm" onClick={()=>{setTarget(r);setModal('edit');}}><Pencil size={13}/></button>
                            <button className="btn btn-danger btn-sm" onClick={()=>{setTarget(r);setModal('delete');}}><Trash2 size={13}/></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="md-pagination">
              <span>{total} unité(s)</span>
              <div className="flex gap-2">
                <button className="btn btn-secondary btn-sm" disabled={page===1} onClick={()=>setPage(p=>p-1)}>Préc.</button>
                <span style={{lineHeight:'30px'}}>Page {page}</span>
                <button className="btn btn-secondary btn-sm" disabled={rows.length<20} onClick={()=>setPage(p=>p+1)}>Suiv.</button>
              </div>
            </div>
          </>
        )}
      </div>

      <Modal open={modal==='create'} title="Nouvelle unité" onClose={close}>
        <UniteForm onSave={saved} onCancel={close}/>
      </Modal>
      <Modal open={modal==='edit'} title="Modifier l'unité" onClose={close}>
        {target && <UniteForm initial={target} onSave={saved} onCancel={close}/>}
      </Modal>
      <Modal open={modal==='delete'} title="Confirmer la suppression" onClose={close} width={440}>
        {target && <DeleteConfirm item={target} onConfirm={doDelete} onCancel={close} loading={deleting}/>}
      </Modal>
    </PageShell>
  );
}
