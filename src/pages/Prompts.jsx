
import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import Layout from '../components/Layout';
import { useToast } from '../components/Toast';
import ImportModal from '../components/ImportModal';
 
const PAGE_SIZE = 15;
 
export default function Prompts() {
  const [posts, setPosts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(1);
  const [showImport, setShowImport] = useState(false);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
 
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setPosts(list);
      setFiltered(list);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);
 
  useEffect(() => { load(); }, [load]);
 
  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(q ? posts.filter((p) => p.title?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q)) : posts);
    setPage(1);
  }, [search, posts]);
 
  const toggleSelect = (id) => setSelected((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]);
  const selectAll = () => setSelected(selected.length === filtered.length ? [] : filtered.map((p) => p.id));
 
  const deleteSingle = async (id) => {
    if (!window.confirm('Delete this post?')) return;
    await deleteDoc(doc(db, 'posts', id));
    toast('Post deleted');
    load();
  };
 
  const deleteSelected = async () => {
    if (!window.confirm(`Delete ${selected.length} post(s)?`)) return;
    await Promise.all(selected.map((id) => deleteDoc(doc(db, 'posts', id))));
    toast(`${selected.length} post(s) deleted`);
    setSelected([]);
    load();
  };
 
  const exportCSV = () => {
    const headers = ['title','category','badge','tags','views','createdAt'];
    const rows = filtered.map((p) => [
      `"${p.title || ''}"`, p.category || '', p.badge || '',
      `"${(p.tags || []).join(',')}"`, p.views || 0,
      p.createdAt?.toDate ? p.createdAt.toDate().toLocaleDateString() : '',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'prompze-posts.csv'; a.click();
    toast('CSV exported');
  };
 
  const exportJSON = () => {
    const json = JSON.stringify(filtered.map(({ id, title, category, badge, tags, image, prompt, views }) => ({ id, title, category, badge, tags, image, prompt, views })), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'prompze-posts.json'; a.click();
    toast('JSON exported');
  };
 
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
 
  return (
    <Layout>
      <div style={s.topRow}>
        <div>
          <h1 style={s.h1}>Prompts</h1>
          <p style={s.sub}>{filtered.length} total posts</p>
        </div>
        <div style={s.topActions}>
          <button onClick={() => setShowImport(true)} style={s.exportBtn}>Import</button>
          <button onClick={exportCSV} style={s.exportBtn}>Export CSV</button>
          <button onClick={exportJSON} style={s.exportBtn}>Export JSON</button>
          <Link to="/add" style={s.addBtn}>+ Add New Post</Link>
          <Link to="/bulk-add" style={s.addBtnSecondary}>Bulk Add</Link>
        </div>
      </div>
 
      <div style={s.card}>
        <div style={s.toolbar}>
          <input
            placeholder="Search prompts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={s.search}
          />
          {selected.length > 0 && (
            <button onClick={deleteSelected} style={s.deleteSelBtn}>
              Delete ({selected.length})
            </button>
          )}
        </div>
 
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}><input type="checkbox" checked={selected.length === filtered.length && filtered.length > 0} onChange={selectAll} /></th>
              {['Image','Title','Category','Flags','Views','Date','Actions'].map((h) => <th key={h} style={s.th}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ ...s.td, textAlign: 'center', color: '#9ca3af' }}>Loading...</td></tr>
            ) : paginated.map((p) => (
              <tr key={p.id} style={s.tr}>
                <td style={s.td}><input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleSelect(p.id)} /></td>
                <td style={s.td}>
                  {p.image ? <img src={p.image} alt="" style={s.thumb} /> : <div style={s.thumbPlaceholder} />}
                </td>
                <td style={s.td}>
                  <div style={s.titleText}>{p.title?.length > 28 ? p.title.slice(0, 28) + '…' : p.title}</div>
                  <div style={s.subText}>{p.prompt?.slice(0, 30)}…</div>
                </td>
                <td style={s.td}>{p.category}</td>
                <td style={s.td}>
                  <span style={s.activeDot}>● Active</span>
                  {p.badge === 'Trending' && <><br/><span style={s.trendingDot}>↑ Trending</span></>}
                  {p.badge && <><br/><span style={s.newStar}>★ {p.badge}</span></>}
                </td>
                <td style={s.td}>{p.views || 0}</td>
                <td style={s.td}>{p.createdAt?.toDate ? p.createdAt.toDate().toLocaleDateString('en-GB') : '—'}</td>
                <td style={s.td}>
                  <Link to={`/edit/${p.id}`} style={s.editLink}>Edit</Link>
                  {' '}
                  <button onClick={() => deleteSingle(p.id)} style={s.deleteLink}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
 
        {/* Pagination */}
        {totalPages > 1 && (
          <div style={s.pagination}>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button key={n} onClick={() => setPage(n)} style={{ ...s.pageBtn, ...(n === page ? s.pageBtnActive : {}) }}>{n}</button>
            ))}
          </div>
        )}
      </div>
 
      {showImport && (
        <ImportModal
          onClose={() => setShowImport(false)}
          onImported={load}
        />
      )}
    </Layout>
  );
}

const s = {
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 },
  h1: { fontSize: 26, fontWeight: 800, color: '#f6f6f6', margin: '0 0 4px' },
  sub: { color: '#bcbec2', fontSize: 14, margin: 0 },
  topActions: { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' },
  exportBtn: { padding: '9px 16px', borderRadius: 8, border: '1px solid #e5e7eb', backgroundColor: '#fff', color: '#374151', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  addBtn: { padding: '10px 18px', borderRadius: 8, backgroundColor: '#00D4FF', color: '#0B0B0B', fontSize: 13, fontWeight: 800, textDecoration: 'none' },
  addBtnSecondary: { padding: '10px 18px', borderRadius: 8, border: '1px solid #bcbcbc', backgroundColor: '#fff', color: '#374151', fontSize: 13, fontWeight: 700, textDecoration: 'none' },
  card: { backgroundColor: '#01171cc4', borderRadius: 14, border: '1px solid #b0b0b0', overflow: 'hidden' },
  toolbar: { padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', gap: 12, alignItems: 'center' },
  search: { flex: 1, maxWidth: 320, padding: '9px 14px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 14, outline: 'none', color: '#efefef' },
  deleteSelBtn: { backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', padding: '9px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', color: '#9ca3af', fontSize: 12, fontWeight: 600, padding: '10px 14px', borderBottom: '1px solid #f3f4f6', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid #f9fafb' },
  td: { padding: '12px 14px', fontSize: 13, color: '#b4bac5', verticalAlign: 'middle' },
  thumb: { width: 44, height: 44, objectFit: 'cover', borderRadius: 6 },
  thumbPlaceholder: { width: 44, height: 44, borderRadius: 6, backgroundColor: '#f3f4f6' },
  titleText: { fontWeight: 600, color: '#f0f0f0', fontSize: 13 },
  subText: { color: '#b2b4b8', fontSize: 12, marginTop: 2 },
  activeDot: { color: '#10b981', fontSize: 12, fontWeight: 600 },
  trendingDot: { color: '#8b5cf6', fontSize: 12, fontWeight: 600 },
  newStar: { color: '#f59e0b', fontSize: 12, fontWeight: 600 },
  editLink: { color: '#00D4FF', fontWeight: 700, fontSize: 13, textDecoration: 'none' },
  deleteLink: { color: '#ef4444', fontWeight: 700, fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', padding: 0 },
  pagination: { display: 'flex', gap: 6, padding: '16px 20px', justifyContent: 'center' },
  pageBtn: { width: 34, height: 34, borderRadius: 8, border: '1px solid #e5e7eb', backgroundColor: '#fff', color: '#374151', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  pageBtnActive: { backgroundColor: '#00D4FF', borderColor: '#00D4FF', color: '#0B0B0B' },
};