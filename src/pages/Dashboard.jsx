import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';
import Layout from '../components/Layout';

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, active: 0, trending: 0, views: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(collection(db, 'posts'));
        const posts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const total = posts.length;
        const active = posts.length;
        const trending = posts.filter((p) => p.badge === 'Trending').length;
        const views = posts.reduce((acc, p) => acc + (p.views || 0), 0);
        setStats({ total, active, trending, views });
        setRecent(posts.slice(0, 5));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const statCards = [
    { label: 'Total Posts', value: stats.total, color: '#3b82f6' },
    { label: 'Active', value: stats.active, color: '#10b981' },
    { label: 'Trending', value: stats.trending, color: '#8b5cf6' },
    { label: 'Total Views', value: stats.views, color: '#3b82f6' },
  ];

  return (
    <Layout>
      <h1 style={s.h1}>Dashboard</h1>
      <p style={s.sub}>Overview of your PrompZe content</p>

      {/* Stat cards */}
      <div style={s.statsRow}>
        {statCards.map((c) => (
          <div key={c.label} style={s.statCard}>
            <span style={{ ...s.statDot, background: c.color }} />
            <div style={s.statValue}>{loading ? '—' : c.value}</div>
            <div style={s.statLabel}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* Recent posts */}
      <div style={s.section}>
        <div style={s.sectionHead}>
          <span style={s.sectionTitle}>Recent Posts</span>
          <Link to="/prompts" style={s.viewAll}>View all →</Link>
        </div>
        <table style={s.table}>
          <thead>
            <tr>{['Title','Category','Status','Views','Date'].map((h) => (
              <th key={h} style={s.th}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {recent.map((p) => (
              <tr key={p.id} style={s.tr}>
                <td style={s.td}>{p.title?.length > 38 ? p.title.slice(0, 38) + '…' : p.title}</td>
                <td style={s.td}>{p.category}</td>
                <td style={s.td}><span style={s.activeBadge}>Active</span></td>
                <td style={s.td}>{p.views || 0}</td>
                <td style={s.td}>{p.createdAt?.toDate ? p.createdAt.toDate().toLocaleDateString('en-GB') : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

const s = {
  h1: { fontSize: 26, fontWeight: 800, color: '#ffffff', margin: '0 0 4px' },
  sub: { color: '#c3c3c3', fontSize: 14, marginBottom: 28 },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 32 },
  statCard: { backgroundColor: '#30454f', borderRadius: 14, padding: '22px 24px', border: '1px solid #a4a4a4', position: 'relative' },
  statDot: { width: 10, height: 10, borderRadius: '50%', display: 'inline-block', marginBottom: 12 },
  statValue: { fontSize: 32, fontWeight: 800, color: '#ffffff', lineHeight: 1 },
  statLabel: { color: '#b0b0b0', fontSize: 13, marginTop: 6 },
  section: { backgroundColor: '#01171cc4', borderRadius: 14, border: '1px solid #ababab', padding: 24 },
  sectionHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  sectionTitle: { fontSize: 16, fontWeight: 700, color: 'rgb(253, 253, 253)' },
  viewAll: { color: '#00D4FF', fontSize: 13, fontWeight: 600, textDecoration: 'none' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', color: '#ecd2a9', fontSize: 12, fontWeight: 600, padding: '8px 12px', borderBottom: '1px solid #f3f4f6' },
  tr: { borderBottom: '1px solid #f9fafb' },
  td: { padding: '12px 12px', fontSize: 14, color: '#cacaca' },
  activeBadge: { backgroundColor: '#7ae7a4', color: '#065f46', fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 20 },
};