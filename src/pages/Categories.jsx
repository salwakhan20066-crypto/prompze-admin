import { useEffect, useState } from 'react';
import { collection, getDocs, addDoc, deleteDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import Layout from '../components/Layout';
import { useToast } from '../components/Toast';

export default function Categories() {
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [editId, setEditId] = useState(null);
  const [editVal, setEditVal] = useState('');
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    const snap = await getDocs(collection(db, 'categories'));
    setCats(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    const label = newLabel.trim();
    const slug = label.toLowerCase().replace(/\s+/g, '-');
    const order = cats.length;
    await addDoc(collection(db, 'categories'), { label, slug, order, active: true });
    toast('Category added');
    setNewLabel(''); setShowAdd(false); load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete category?')) return;
    await deleteDoc(doc(db, 'categories', id));
    toast('Category deleted');
    load();
  };

  const startEdit = (cat) => { setEditId(cat.id); setEditVal(cat.label); };
  const saveEdit = async () => {
    const label = editVal.trim();
    if (!label) return;
    await updateDoc(doc(db, 'categories', editId), { label, slug: label.toLowerCase().replace(/\s+/g, '-') });
    toast('Category updated');
    setEditId(null); load();
  };

  return (
    <Layout>
      <div style={s.topRow}>
        <div>
          <h1 style={s.h1}>Categories</h1>
          <p style={s.sub}>{cats.length} categories</p>
        </div>
        <button onClick={() => setShowAdd((p) => !p)} style={s.addBtn}>+ Add Category</button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} style={s.addForm}>
          <input
            autoFocus
            placeholder="Category name (e.g. Anime)"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            style={s.addInput}
          />
          <button type="submit" style={s.saveBtn}>Save</button>
          <button type="button" onClick={() => setShowAdd(false)} style={s.cancelBtn}>Cancel</button>
        </form>
      )}

      <div style={s.card}>
        <table style={s.table}>
          <thead>
            <tr>{['Name','Slug','Order','Status','Actions'].map((h) => <th key={h} style={s.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: 24, textAlign: 'center', color: '#9ca3af' }}>Loading...</td></tr>
            ) : cats.sort((a, b) => (a.order || 0) - (b.order || 0)).map((cat, i) => (
              <tr key={cat.id} style={s.tr}>
                <td style={s.td}>
                  {editId === cat.id ? (
                    <input value={editVal} onChange={(e) => setEditVal(e.target.value)} style={s.editInput} autoFocus />
                  ) : (
                    <span style={s.nameText}>{cat.label}</span>
                  )}
                </td>
                <td style={s.td}><code style={s.slug}>{cat.slug || cat.label?.toLowerCase().replace(/\s+/g,'-')}</code></td>
                <td style={s.td}>{cat.order ?? i}</td>
                <td style={s.td}><span style={s.activeBadge}>Active</span></td>
                <td style={s.td}>
                  {editId === cat.id ? (
                    <>
                      <button onClick={saveEdit} style={s.saveLink}>Save</button>
                      {' '}
                      <button onClick={() => setEditId(null)} style={s.cancelLink}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => startEdit(cat)} style={s.editLink}>Edit</button>
                      {' '}
                      <button onClick={() => handleDelete(cat.id)} style={s.deleteLink}>Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

const s = {
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  h1: { fontSize: 26, fontWeight: 800, color: '#ffffff', margin: '0 0 4px' },
  sub: { color: '#adb2bc', fontSize: 14, margin: 0 },
  addBtn: { padding: '10px 18px', borderRadius: 8, backgroundColor: '#00D4FF', color: '#0B0B0B', fontSize: 13, fontWeight: 800, border: 'none', cursor: 'pointer' },
  addForm: { backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: '14px 18px', display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16 },
  addInput: { flex: 1, padding: '9px 14px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 14, outline: 'none' },
  saveBtn: { padding: '9px 16px', borderRadius: 8, backgroundColor: '#00D4FF', color: '#0B0B0B', border: 'none', fontWeight: 800, fontSize: 13, cursor: 'pointer' },
  cancelBtn: { padding: '9px 16px', borderRadius: 8, border: '1px solid #e5e7eb', backgroundColor: '#fff', color: '#6b7280', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  card: { backgroundColor: '#01171cc4', borderRadius: 14, border: '1px solid #b1b1b1', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', color: '#ffffff', fontSize: 12, fontWeight: 600, padding: '12px 18px', borderBottom: '1px solid #717171' },
  tr: { borderBottom: '1px solid #131e29' },
  td: { padding: '14px 18px', fontSize: 14, color: '#b1b6bc' },
  nameText: { fontWeight: 600, color: '#dcdcdc' },
  slug: { backgroundColor: '#19304e', padding: '3px 8px', borderRadius: 6, fontSize: 13, color: '#d1d9e7', fontFamily: 'monospace' },
  activeBadge: { backgroundColor: '#79ffba', color: '#065f46', fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 20 },
  editInput: { padding: '7px 10px', borderRadius: 6, border: '1px solid #00D4FF', fontSize: 14, outline: 'none' },
  editLink: { color: '#00D4FF', fontWeight: 700, fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', padding: 0 },
  deleteLink: { color: '#ef4444', fontWeight: 700, fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', padding: 0 },
  saveLink: { color: '#10b981', fontWeight: 700, fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', padding: 0 },
  cancelLink: { color: '#9ca3af', fontWeight: 700, fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', padding: 0 },
};