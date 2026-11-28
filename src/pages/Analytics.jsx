import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import Layout from '../components/Layout';

export default function Analytics() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocs(collection(db, 'posts')).then((snap) => {
      setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
  }, []);

  const topPosts = [...posts].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 10);

  const catCount = posts.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});
  const topCats = Object.entries(catCount).sort((a, b) => b[1] - a[1]);

  return (
    <Layout>
      <h1 style={s.h1}>Analytics</h1>
      <p style={s.sub}>Performance overview</p>

      <div style={s.grid}>
        {/* Most viewed */}
        <div style={s.card}>
          <h2 style={s.cardTitle}>Most Viewed Posts</h2>
          {loading ? <p style={s.muted}>Loading...</p> : topPosts.map((p, i) => (
            <div key={p.id} style={s.row}>
              <span style={s.rank}>#{i + 1}</span>
              <span style={s.postTitle}>{p.title?.slice(0, 32)}…</span>
              <span style={s.views}>{p.views || 0} views</span>
            </div>
          ))}
        </div>

        {/* Popular categories */}
        <div style={s.card}>
          <h2 style={s.cardTitle}>Popular Categories</h2>
          {loading ? <p style={s.muted}>Loading...</p> : topCats.map(([cat, count]) => (
            <div key={cat} style={s.row}>
              <span style={s.catName}>{cat}</span>
              <div style={s.barWrap}>
                <div style={{ ...s.bar, width: `${Math.min((count / posts.length) * 100, 100)}%` }} />
              </div>
              <span style={s.views}>{count}</span>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}

const s = {
  h1: { fontSize: 26, fontWeight: 800, color: '#ffffff', margin: '0 0 4px' },
  sub: { color: '#6b7280', fontSize: 14, marginBottom: 28 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 },
  card: { backgroundColor: '#01171cc4', borderRadius: 14, border: '1px solid #b1b1b1', padding: 24 },
  cardTitle: { fontSize: 15, fontWeight: 700, color: '#ffffff', marginBottom: 16 },
  row: { display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid #f9fafb' },
  rank: { color: '#c1c1c1', fontSize: 13, fontWeight: 700, width: 28 },
  postTitle: { flex: 1, fontSize: 13, color: '#b5b5b5', fontWeight: 500 },
  catName: { fontSize: 13, color: '#b9b9b9', fontWeight: 600, width: 80 },
  views: { fontSize: 13, color: '#24d900', fontWeight: 600 },
  barWrap: { flex: 1, backgroundColor: '#ffffff', borderRadius: 4, height: 8 },
  bar: { height: 8, borderRadius: 4, backgroundColor: '#00D4FF' },
  muted: { color: '#9ca3af', fontSize: 13 },
};