import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/dashboard');
    } catch {
      setError('Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.screen}>
      <div style={s.card}>
        <div style={s.logo}>
          <span style={s.logoPZ}>PrompZe</span>
          <span style={s.logoAdmin}>Admin</span>
        </div>
        <p style={s.sub}>Sign in to manage your content</p>
        <form onSubmit={handleLogin}>
          <label style={s.label}>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={s.input} placeholder="admin@example.com" required />
          <label style={s.label}>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={s.input} placeholder="••••••••" required />
          {error && <p style={s.error}>{error}</p>}
          <button type="submit" style={s.btn} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>
      </div>
    </div>
  );
}

const s = {
  screen: { minHeight: '100vh', backgroundColor: '#f5f6fa', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui,-apple-system,sans-serif' },
  card: { backgroundColor: '#fff', borderRadius: 16, border: '1px solid #e5e7eb', padding: '40px 36px', width: '100%', maxWidth: 380, boxShadow: '0 4px 24px rgba(0,0,0,0.06)' },
  logo: { textAlign: 'center', marginBottom: 6 },
  logoPZ: { color: '#00D4FF', fontWeight: 900, fontSize: 24 },
  logoAdmin: { color: '#9ca3af', fontSize: 14, fontWeight: 600, marginLeft: 6 },
  sub: { color: '#9ca3af', fontSize: 14, textAlign: 'center', marginBottom: 28 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 },
  input: { width: '100%', padding: '11px 14px', marginBottom: 16, borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 14, outline: 'none', color: '#111827', boxSizing: 'border-box' },
  btn: { width: '100%', padding: '12px', borderRadius: 8, backgroundColor: '#00D4FF', color: '#0B0B0B', border: 'none', fontSize: 15, fontWeight: 800, cursor: 'pointer' },
  error: { color: '#ef4444', fontSize: 13, marginBottom: 12, textAlign: 'center' },
};