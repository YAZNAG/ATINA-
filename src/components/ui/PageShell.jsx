export function PageShell({ title, actions, tabs, activeTab, onTab, children }) {
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{title}</h1>
        <div className="flex gap-2">{actions}</div>
      </div>
      {tabs && (
        <div className="tabs" style={{ marginBottom: 20 }}>
          {tabs.map(t => (
            <button key={t.key} className={`tab${activeTab === t.key ? ' active' : ''}`} onClick={() => onTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}

export function LoadingCard() {
  return (
    <div className="card" style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
      <div className="spinner" />
    </div>
  );
}

export function ErrorCard({ message }) {
  return (
    <div className="card" style={{ color: 'var(--danger)', padding: 20 }}>
      Erreur : {message}
    </div>
  );
}
