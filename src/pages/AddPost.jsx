import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import Layout from '../components/Layout';
import ImageUpload from '../components/ImageUpload';
import { useToast } from '../components/Toast';

export default function AddPost() {
  const [form, setForm] = useState({ title: '', category: 'image', badge: 'New', tags: '', prompt: '' });
  const [image, setImage] = useState('');
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    getDocs(collection(db, 'categories')).then((snap) => {
      setCategories(snap.docs.map((d) => d.data()));
    });
  }, []);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast('Title is required', 'error'); return; }
    if (!image) { toast('Please upload an image', 'error'); return; }
    setSaving(true);
    try {
      await addDoc(collection(db, 'posts'), {
        ...form,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        image,
        views: 0,
        createdAt: serverTimestamp(),
      });
      toast('Post published!');
      navigate('/prompts');
    } catch (err) {
      toast('Failed to publish', 'error');
    } finally { setSaving(false); }
  };

  const allCats = categories.length > 0 ? categories : [
    {slug:'image',label:'Image'},{slug:'video',label:'Video'},{slug:'cinematic',label:'Cinematic'},
    {slug:'prof-dp',label:'Prof DP'},{slug:'logo',label:'Logo'},{slug:'eid',label:'Eid'},
    {slug:'sports',label:'Sports'},{slug:'boys',label:'Boys'},{slug:'girls',label:'Girls'},
  ];

  return (
    <Layout>
      <div style={s.back}><Link to="/prompts" style={s.backLink}>← Back to Prompts</Link></div>
      <h1 style={s.h1}>Add New Post</h1>
      <form onSubmit={handleSubmit} style={s.form}>
        <div style={s.grid}>
          <div style={s.left}>
            <Field label="Title">
              <input style={s.input} value={form.title} onChange={set('title')} placeholder="Enter post title..." />
            </Field>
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
            <Field label="Tags (comma separated)">
              <input style={s.input} value={form.tags} onChange={set('tags')} placeholder="portrait, cinematic, fashion" />
            </Field>
            <Field label="Prompt Text">
              <textarea style={{ ...s.input, minHeight: 120, resize: 'vertical' }} value={form.prompt} onChange={set('prompt')} placeholder="Write the AI prompt here..." />
            </Field>
          </div>
          <div style={s.right}>
            <Field label="Post Image">
              <ImageUpload value={image} onChange={setImage} />
            </Field>
          </div>
        </div>
        <div style={s.actions}>
          <Link to="/prompts" style={s.cancelBtn}>Cancel</Link>
          <button type="submit" style={s.submitBtn} disabled={saving}>{saving ? 'Publishing...' : 'Publish Post'}</button>
        </div>
      </form>
    </Layout>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}

const s = {
  back: { marginBottom: 12 },
  backLink: { color: '#00D4FF', fontSize: 13, fontWeight: 700, textDecoration: 'none' },
  h1: { fontSize: 24, fontWeight: 800, color: '#e3e3e3', marginBottom: 24 },
  form: { backgroundColor: '#01171cc4', borderRadius: 14, border: '1px solid #cecece', padding: 28 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 },
  left: {},
  right: {},
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  input: { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #c2c2c2', fontSize: 14, outline: 'none', color: '#d6d6d6', boxSizing: 'border-box', fontFamily: 'inherit', backgroundColor: '#474242' },
  actions: { display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24, paddingTop: 20, borderTop: '1px solid #f3f4f6' },
  cancelBtn: { padding: '10px 20px', borderRadius: 8, border: '1px solid #e5e7eb', color: '#858585', fontSize: 14, fontWeight: 600, textDecoration: 'none' },
  submitBtn: { padding: '10px 24px', borderRadius: 8, backgroundColor: '#00D4FF', color: '#0B0B0B', border: 'none', fontSize: 14, fontWeight: 800, cursor: 'pointer' },
};