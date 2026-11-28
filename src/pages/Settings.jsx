import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import Layout from '../components/Layout';
import { useToast } from '../components/Toast';

export default function Settings() {
  const [form, setForm] = useState({ appName: 'PrompZe', primaryColor: '#00D4FF', aboutText: '', contactEmail: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    getDoc(doc(db, 'settings', 'app')).then((snap) => {
      if (snap.exists()) setForm((p) => ({ ...p, ...snap.data() }));
      setLoading(false);
    });
  }, []);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'app'), form, { merge: true });
      toast('Settings saved!');
    } catch { toast('Failed to save', 'error'); }
    finally { setSaving(false); }
  };

  if (loading) return <Layout><p style={{ color: '#9ca3af' }}>Loading...</p></Layout>;

  return (
    <Layout>
      <h1 style={s.h1}>App Settings</h1>
      <p style={s.sub}>Customize your PrompZe app</p>

      <form onSubmit={handleSave} style={s.card}>
        <Section title="Branding">
          <Field label="App Name"><input style={s.input} value={form.appName} onChange={set('appName')} /></Field>
          <Field label="Primary Color">
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <input type="color" value={form.primaryColor} onChange={set('primaryColor')} style={s.colorInput} />
              <input style={{ ...s.input, maxWidth: 140 }} value={form.primaryColor} onChange={set('primaryColor')} />
            </div>
          </Field>
        </Section>

        <Section title="About Page">
          <Field label="About Text">
            <textarea style={{ ...s.input, minHeight: 120, resize: 'vertical' }} value={form.aboutText} onChange={set('aboutText')} placeholder="Write your about page content here..." />
          </Field>
          <Field label="Contact Email">
            <input style={s.input} type="email" value={form.contactEmail} onChange={set('contactEmail')} placeholder="contact@example.com" />
          </Field>
        </Section>

        <div style={s.actions}>
          <button type="submit" style={s.saveBtn} disabled={saving}>{saving ? 'Saving...' : 'Save Settings'}</button>
        </div>
      </form>
    </Layout>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <h3 style={{ fontSize: 14, fontWeight: 700, color: '#374151', marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid #f3f4f6' }}>{title}</h3>
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return <div style={{ marginBottom: 16 }}><label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>{label}</label>{children}</div>;
}

const s = {
  h1: { fontSize: 26, fontWeight: 800, color: '#111827', margin: '0 0 4px' },
  sub: { color: '#6b7280', fontSize: 14, marginBottom: 24 },
  card: { backgroundColor: '#fff', borderRadius: 14, border: '1px solid #e5e7eb', padding: 28, maxWidth: 600 },
  input: { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 14, outline: 'none', color: '#111827', boxSizing: 'border-box', fontFamily: 'inherit' },
  colorInput: { width: 40, height: 40, borderRadius: 8, border: '1px solid #e5e7eb', cursor: 'pointer', padding: 2 },
  actions: { paddingTop: 16, borderTop: '1px solid #f3f4f6' },
  saveBtn: { padding: '10px 24px', borderRadius: 8, backgroundColor: '#00D4FF', color: '#0B0B0B', border: 'none', fontSize: 14, fontWeight: 800, cursor: 'pointer' },
};