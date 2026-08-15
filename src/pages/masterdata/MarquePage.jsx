import { useState, useEffect, useCallback } from 'react';
import api from '../../api/client';
import { PageShell, ErrorCard } from '../../components/ui/PageShell';
import Modal from '../../components/ui/Modal';
import { Plus, Search, Pencil, Trash2, RefreshCw, ImageOff } from 'lucide-react';
import './MasterData.css';
import '../../components/ui/Modal.css';

const EMPTY = { name_fr:'', name_ar:'', code:'', description_fr:'', description_ar:'', status:'active' };

function MarqueForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial ?? EMPTY);
  const [logoFile, setLogoFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const submit = async e => {
    e.preventDefault(); setSaving(true); setError(null);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v]) => { if (v!=='') fd.append(k,v); });
      if (logoFile) fd.append('logo', logoFile);
      if (initial?.id) await api.put(`/catalog/brands/${initial.id}`, fd);
      else await api.post('/catalog/brands', fd);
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
          <input className="form-control" value={form.name_fr} onChange={e=>set('name_fr',e.target.value)} required placeholder="ex : Centrale Laitière"/>
        </div>
        <div className="mf-field mf-ar">
          <label className="mf-label">Nom arabe <span>*</span></label>
          <input className="form-control" value={form.name_ar} onChange={e=>set('name_ar',e.target.value)} required placeholder="مثال: سنترال لايتير"/>
        </div>
        <div className="mf-field">
          <label className="mf-label">Code <span>*</span></label>
          <input className="form-control" value={form.code} onChange={e=>set('code',e.target.value.toUpperCase())} required placeholder="MRQ001"/>
        </div>
        <div className="mf-field">
          <label className="mf-label">Statut</label>
          <select className="form-control form-select" value={form.status} onChange={e=>set('status',e.target.value)}>
            <option value="active">Actif</option>
            <option value="inactive">Inactif</option>
          </select>
        </div>
        <div className="mf-field mf-full">
          <label className="mf-label">Logo (jpg/png/webp, max 2 Mo)</label>
          <input type="file" className="form-control" accept=".jpg,.jpeg,.png,.webp" onChange={e=>setLogoFile(e.target.files[0]??null)}/>
          {initial?.logo_url && !logoFile && (
            <div style={{marginTop:6,display:'flex',alignItems:'center',gap:8}}>
              <img src={initial.logo_url} alt="logo" style={{height:36,borderRadius:4,border:'1px solid var(--border)'}}/>
              <span style={{fontSize:12,color:'var(--text-muted)'}}>Logo actuel</span>
            </div>
          )}
        </div>
        <div className="mf-field mf-full">
          <label className="mf-label">Description FR</label>
          <textarea className="form-control" rows={2} value={form.description_fr} onChange={e=>set('description_fr',e.target.value)}/>
        </div>
        <div className="mf-field mf-full mf-ar">
          <label className="mf-label">Description AR</label>
          <textarea className="form-control" rows={2} value={form.description_ar} onChange={e=>set('description_ar',e.target.value)}/>
        </div>
      </div>
      <div className="mf-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Enregistrement…':initial?.id?'Mettre à jour':'Créer la marque'}</button>
      </div>
    </form>
  );
}

function DeleteConfirm({ item, onConfirm, onCancel, loading }) {
  return (
    <div className="del-confirm">
      <p>Supprimer la marque <strong>{item?.name_fr}</strong> ?</p>
      <div className="mf-footer">
        <button className="btn btn-secondary" onClick={onCancel}>Annuler</button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>{loading?'Suppression…':'Supprimer'}</button>
      </div>
    </div>
  );
}

export default function MarquePage() {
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
    api.get(`/catalog/brands?page=${page}&limit=20${search?`&search=${encodeURIComponent(search)}`:''}&status=all`)
      .then(r=>{ const d=r.data; setRows(d.data??[]); setTotal(d.total??d.pagination?.total??0); })
      .catch(e=>setError(e?.response?.data?.message??e.message))
      .finally(()=>setLoading(false));
  }, [page, search]);

  useEffect(()=>{ load(); }, [load]);

  const close = () => { setModal(null); setTarget(null); };
  const saved = () => { close(); load(); };
  const doDelete = async () => {
    setDeleting(true);
    try { await api.delete(`/catalog/brands/${target.id}`); saved(); }
    catch(e){ alert(e?.response?.data?.message??'Erreur'); }
    finally { setDeleting(false); }
  };

  const statusBadge = s => s==='active'
    ? <span className="badge badge-success">Actif</span>
    : <span className="badge badge-gray">Inactif</span>;

  return (
    <PageShell
      title="Marques"
      tabs={[{key:'list',label:'Liste des marques'}]}
      activeTab="list" onTab={()=>{}}
      actions={<button className="btn btn-primary btn-sm" onClick={()=>setModal('create')}><Plus size={14}/> Nouvelle marque</button>}
    >
      <div className="card">
        <div className="md-toolbar">
          <div className="md-search">
            <Search size={14} className="md-search-icon"/>
            <input className="form-control" placeholder="Rechercher une marque…" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/>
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
                  <tr><th>Logo</th><th>Nom FR</th><th>Nom AR</th><th>Code</th><th>Statut</th><th></th></tr>
                </thead>
                <tbody>
                  {rows.length===0
                    ? <tr><td colSpan={6} className="md-empty">Aucune marque</td></tr>
                    : rows.map(r=>(
                      <tr key={r.id}>
                        <td>
                          {r.logo_url
                            ? <img src={r.logo_url} alt={r.name_fr} style={{height:32,width:32,objectFit:'contain',borderRadius:4,border:'1px solid var(--border)'}}/>
                            : <div style={{height:32,width:32,display:'flex',alignItems:'center',justifyContent:'center',background:'var(--bg)',borderRadius:4,border:'1px solid var(--border)'}}><ImageOff size={14} style={{color:'var(--text-muted)'}}/></div>
                          }
                        </td>
                        <td style={{fontWeight:600}}>{r.name_fr}</td>
                        <td className="md-ar">{r.name_ar}</td>
                        <td><code className="md-code">{r.code}</code></td>
                        <td>{statusBadge(r.status)}</td>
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
              <span>{total} marque(s)</span>
              <div className="flex gap-2">
                <button className="btn btn-secondary btn-sm" disabled={page===1} onClick={()=>setPage(p=>p-1)}>Préc.</button>
                <span style={{lineHeight:'30px'}}>Page {page}</span>
                <button className="btn btn-secondary btn-sm" disabled={rows.length<20} onClick={()=>setPage(p=>p+1)}>Suiv.</button>
              </div>
            </div>
          </>
        )}
      </div>

      <Modal open={modal==='create'} title="Nouvelle marque" onClose={close}>
        <MarqueForm onSave={saved} onCancel={close}/>
      </Modal>
      <Modal open={modal==='edit'} title="Modifier la marque" onClose={close}>
        {target && <MarqueForm initial={target} onSave={saved} onCancel={close}/>}
      </Modal>
      <Modal open={modal==='delete'} title="Confirmer la suppression" onClose={close} width={440}>
        {target && <DeleteConfirm item={target} onConfirm={doDelete} onCancel={close} loading={deleting}/>}
      </Modal>
    </PageShell>
  );
}
