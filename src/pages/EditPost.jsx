import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { doc, getDoc, updateDoc, getDocs, collection } from 'firebase/firestore';
import { db } from '../firebase';
import Layout from '../components/Layout';
import ImageUpload from '../components/ImageUpload';
import { useToast } from '../components/Toast';

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ title: '', category: 'image', badge: 'New', tags: '', prompt: '' });
  const [image, setImage] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      getDoc(doc(db, 'posts', id)),
      getDocs(collection(db, 'categories')),
    ]).then(([snap, catSnap]) => {
      if (snap.exists()) {
        const d = snap.data();
        setForm({ title: d.title || '', category: d.category || 'image', badge: d.badge || 'New', tags: (d.tags || []).join(', '), prompt: d.prompt || '' });
        setImage(d.image || '');
      }
      setCategories(catSnap.docs.map((d) => d.data()));
      setLoading(false);
    });
  }, [id]);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast('Title required', 'error'); return; }
    setSaving(true);
    try {
      await updateDoc(doc(db, 'posts', id), {
        ...form,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        image,
      });
      toast('Post updated!');
      navigate('/prompts');
    } catch { toast('Failed to update', 'error'); }
    finally { setSaving(false); }
  };

  const allCats = categories.length > 0 ? categories : [
    {slug:'image',label:'Image'},{slug:'video',label:'Video'},{slug:'cinematic',label:'Cinematic'},
    {slug:'prof-dp',label:'Prof DP'},{slug:'logo',label:'Logo'},{slug:'eid',label:'Eid'},
    {slug:'sports',label:'Sports'},{slug:'boys',label:'Boys'},{slug:'girls',label:'Girls'},
  ];

  if (loading) return <Layout><p style={{ color: '#9ca3af' }}>Loading...</p></Layout>;

  return (
    <Layout>
      <div style={s.back}><Link to="/prompts" style={s.backLink}>← Back to Prompts</Link></div>
      <h1 style={s.h1}>Edit Post</h1>
      <form onSubmit={handleSubmit} style={s.form}>
        <div style={s.grid}>
          <div>
            <Field label="Title"><input style={s.input} value={form.title} onChange={set('title')} /></Field>
            <div style={s.twoCol}>
              <Field label="Category">
                <select style={s.input} value={form.category} onChange={set('category')}>
                  {allCats.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
                </select>
              </Field>
              <Field label="Badge">
                <select style={s.input} value={form.badge} onChange={set('badge')}>
                  <option value="New">New</option>
                  <option value="Trending">Trending</option>
                  <option value="">None</option>
                </select>
              </Field>
            </div>
            <Field label="Tags"><input style={s.input} value={form.tags} onChange={set('tags')} /></Field>
            <Field label="Prompt Text"><textarea style={{ ...s.input, minHeight: 120, resize: 'vertical' }} value={form.prompt} onChange={set('prompt')} /></Field>
          </div>
          <div>
            <Field label="Post Image"><ImageUpload value={image} onChange={setImage} /></Field>
          </div>
        </div>
        <div style={s.actions}>
          <Link to="/prompts" style={s.cancelBtn}>Cancel</Link>
          <button type="submit" style={s.submitBtn} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
        </div>
      </form>
    </Layout>
  );
}

function Field({ label, children }) {
  return <div style={{ marginBottom: 18 }}><label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>{label}</label>{children}</div>;
}

const s = {
  back: { marginBottom: 12 },
  backLink: { color: '#00D4FF', fontSize: 18, fontWeight: 700, textDecoration: 'none' },
  h1: { fontSize: 34, fontWeight: 800, color: '#f5f5f5', marginBottom: 24 },
  form: { backgroundColor: '#01171cc4', borderRadius: 14, border: '1px solid #d2d2d2', padding: 28 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  input: { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #ffffff', fontSize: 14, outline: 'none', color: '#ffffff', boxSizing: 'border-box', fontFamily: 'inherit' },
  actions: { display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24, paddingTop: 20, borderTop: '1px solid #ffffff' },
  cancelBtn: { padding: '10px 20px', borderRadius: 8, border: '1px solid #ffffff', color: '#ffffff', fontSize: 14, fontWeight: 600, textDecoration: 'none' },
  submitBtn: { padding: '10px 24px', borderRadius: 8, backgroundColor: '#00D4FF', color: '#0B0B0B', border: 'none', fontSize: 14, fontWeight: 800, cursor: 'pointer' },
};