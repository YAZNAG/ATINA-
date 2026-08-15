import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import './LoginPage.css';

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to="/dashboard" replace />;

  const handle = async (e) => {
    e.preventDefault();
    setError('');
    const res = await login(form.email, form.password);
    if (res.ok) navigate('/dashboard');
    else setError(res.message || 'Identifiants incorrects');
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-brand-icon">A</div>
          <h1>ATINA</h1>
          <p>Back-Office de gestion</p>
        </div>
        <form onSubmit={handle}>
          <div className="form-group">
            <label>Adresse email</label>
            <input
              className="form-control"
              type="email"
              placeholder="admin@darkstore.local"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label>Mot de passe</label>
            <div className="password-wrap">
              <input
                className="form-control"
                type={show ? 'text' : 'password'}
                placeholder="••••••••••"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required
              />
              <button type="button" className="password-toggle" onClick={() => setShow(s => !s)}>
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          {error && <div className="login-error">{error}</div>}
          <button className="btn btn-primary w-full" type="submit" disabled={loading}>
            {loading ? <Loader2 size={16} className="spin" /> : null}
            Se connecter
          </button>
        </form>
      </div>
    </div>
  );
}
