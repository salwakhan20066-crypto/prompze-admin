import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { db, CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from '../firebase';
import Layout from '../components/Layout';
import { useToast } from '../components/Toast';

const emptyRow = () => ({ title: '', category: 'image', badge: 'New', tags: '', prompt: '', file: null, preview: null });

export default function BulkAdd() {
  const [rows, setRows] = useState([emptyRow(), emptyRow(), emptyRow()]);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState('');
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    getDocs(collection(db, 'categories')).then((snap) => setCategories(snap.docs.map((d) => d.data())));
  }, []);

  const upd = (i, k, v) => setRows((p) => { const c = [...p]; c[i] = { ...c[i], [k]: v }; return c; });

  const onFile = (i, file) => {
    if (!file) return;
    upd(i, 'file', file);
    upd(i, 'preview', URL.createObjectURL(file));
  };

  const upload = async (file) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body: fd });
    const data = await res.json();
    return data.secure_url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const valid = rows.filter((r) => r.title.trim() && r.file);
    if (!valid.length) { toast('Add at least one post with title + image', 'error'); return; }
    setSaving(true);
    try {
      for (let i = 0; i < valid.length; i++) {
        setProgress(`Uploading ${i + 1} of ${valid.length}...`);
        const imageUrl = await upload(valid[i].file);
        await addDoc(collection(db, 'posts'), {
          title: valid[i].title.trim(), category: valid[i].category, badge: valid[i].badge,
          tags: valid[i].tags.split(',').map((t) => t.trim()).filter(Boolean),
          prompt: valid[i].prompt.trim(), image: imageUrl, views: 0, createdAt: serverTimestamp(),
        });
      }
      toast(`${valid.length} posts published!`);
      navigate('/prompts');
    } catch { toast('Something went wrong', 'error'); }
    finally { setSaving(false); setProgress(''); }
  };

  const allCats = categories.length > 0 ? categories : [
    {slug:'image',label:'Image'},{slug:'video',label:'Video'},{slug:'cinematic',label:'Cinematic'},
    {slug:'prof-dp',label:'Prof DP'},{slug:'girls',label:'Girls'},{slug:'boys',label:'Boys'},
  ];

  return (
    <Layout>
      <div style={s.back}><Link to="/prompts" style={s.backLink}>← Back to Prompts</Link></div>
      <h1 style={s.h1}>Bulk Add Posts</h1>
      <form onSubmit={handleSubmit}>
        {rows.map((row, i) => (
          <div key={i} style={s.rowCard}>
            <div style={s.rowHead}>
              <span style={s.rowNum}>Post #{i + 1}</span>
              {rows.length > 1 && <button type="button" onClick={() => setRows((p) => p.filter((_, idx) => idx !== i))} style={s.removeBtn}>Remove</button>}
            </div>
            <div style={s.rowGrid}>
              <div>
                <input placeholder="Title" value={row.title} onChange={(e) => upd(i, 'title', e.target.value)} style={s.input} />
                <div style={s.twoCol}>
                  <select value={row.category} onChange={(e) => upd(i, 'category', e.target.value)} style={s.input}>
                    {allCats.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
                  </select>
                  <select value={row.badge} onChange={(e) => upd(i, 'badge', e.target.value)} style={s.input}>
                    <option value="New">New</option>
                    <option value="Trending">Trending</option>
                    <option value="">None</option>
                  </select>
                </div>
                <input placeholder="Tags (comma separated)" value={row.tags} onChange={(e) => upd(i, 'tags', e.target.value)} style={s.input} />
                <textarea placeholder="Prompt text..." value={row.prompt} onChange={(e) => upd(i, 'prompt', e.target.value)} style={{ ...s.input, minHeight: 80, resize: 'vertical' }} />
              </div>
              <div>
                <div
                  style={{ ...s.dropZone, ...(row.preview ? s.dropZoneImg : {}) }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); onFile(i, e.dataTransfer.files[0]); }}
                  onClick={() => document.getElementById(`file-${i}`).click()}
                >
                  {row.preview ? <img src={row.preview} alt="" style={s.preview} /> : <span style={s.dropHint}>📁 Drag & drop or click</span>}
                </div>
                <input id={`file-${i}`} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => onFile(i, e.target.files[0])} />
              </div>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setRows((p) => [...p, emptyRow()])} style={s.addRowBtn}>+ Add Another Post</button>
        {progress && <p style={s.progress}>{progress}</p>}
        <button type="submit" style={s.submitBtn} disabled={saving}>{saving ? 'Publishing...' : 'Publish All'}</button>
      </form>
    </Layout>
  );
}

const s = {
  back: { marginBottom: 12 },
  backLink: { color: '#00D4FF', fontSize: 13, fontWeight: 700, textDecoration: 'none' },
  h1: { fontSize: 24, fontWeight: 800, color: '#ffffff', marginBottom: 20 },
  rowCard: { backgroundColor: '#01171cc4', borderRadius: 14, border: '1px solid #c4cee3', padding: 20, marginBottom: 14 },
  rowHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  rowNum: { color: '#00D4FF', fontWeight: 800, fontSize: 13 },
  removeBtn: { backgroundColor: '#dbabab', color: '#dc2626', border: 'none', padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' },
  rowGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  input: { width: '100%', padding: '10px 14px', marginBottom: 10, borderRadius: 8, border: '1px solid #dddddd', fontSize: 14, outline: 'none', color: '#fcfcfc', boxSizing: 'border-box', fontFamily: 'inherit' },
  dropZone: { border: '2px dashed #d1d5db', borderRadius: 10, padding: 32, textAlign: 'center', cursor: 'pointer', backgroundColor: '#fafafa', minHeight: 140, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  dropZoneImg: { padding: 6, border: '2px solid #e5e7eb' },
  dropHint: { color: '#767c85', fontSize: 13 },
  preview: { width: '50%', maxHeight: 360, objectFit: 'cover', borderRadius: 5 },
  addRowBtn: { width: '100%', padding: 14, borderRadius: 10, border: '2px dashed #d1d5db', backgroundColor: '#fafafa', color: '#9ca3af', fontSize: 14, fontWeight: 700, cursor: 'pointer', marginBottom: 14 },
  progress: { color: '#3e4344', fontSize: 13, textAlign: 'center', marginBottom: 10 },
  submitBtn: { width: '100%', padding: 14, borderRadius: 10, backgroundColor: '#00D4FF', color: '#0B0B0B', border: 'none', fontSize: 15, fontWeight: 800, cursor: 'pointer' },
};