import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';

const NAV = [
  { path: '/dashboard', label: 'Dashboard', icon: '▪' },
  { path: '/prompts',   label: 'Prompts',   icon: '✦' },
  { path: '/categories',label: 'Categories',icon: '✦' },
  { path: '/analytics', label: 'Analytics', icon: '✦' },
];

const MOBILE_BREAKPOINT = 860;

export default function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= MOBILE_BREAKPOINT : false
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth <= MOBILE_BREAKPOINT;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(false); // reset on desktop
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Close sidebar automatically when navigating on mobile
  useEffect(() => {
    if (isMobile) setSidebarOpen(false);
  }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const sidebarStyle = {
    ...s.sidebar,
    ...(isMobile
      ? {
          position: 'fixed',
          top: 0,
          left: 0,
          zIndex: 60,
          transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.25s ease',
          boxShadow: sidebarOpen ? '4px 0 24px rgba(0,0,0,0.4)' : 'none',
        }
      : {}),
  };

  return (
    <div style={s.shell}>
      {/* Mobile top bar */}
      {isMobile && (
        <div style={s.topbar}>
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            style={s.hamburgerBtn}
            aria-label="Toggle menu"
          >
            <span style={s.hamburgerIcon}>{sidebarOpen ? '✕' : '☰'}</span>
          </button>
          <span style={s.topbarBrand}>
            <span style={s.brandPZ}>PrompZe</span>
            <span style={s.brandAdmin}>Admin</span>
          </span>
          <div style={{ width: 38 }} />
        </div>
      )}

      {/* Backdrop overlay (mobile only, when sidebar open) */}
      {isMobile && sidebarOpen && (
        <div style={s.backdrop} onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside style={sidebarStyle}>
        {!isMobile && (
          <div style={s.brand}>
            <span style={s.brandPZ}>PrompZe</span>
            <span style={s.brandAdmin}>Admin</span>
          </div>
        )}

        <nav style={{ ...s.nav, ...(isMobile ? { marginTop: 70 } : {}) }}>
          {NAV.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{ ...s.navItem, ...(active ? s.navItemActive : {}) }}
              >
                <span style={{ ...s.navDot, ...(active ? s.navDotActive : {}) }}>
                  {item.icon}
                </span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button onClick={handleLogout} style={s.signOut}>
          Sign out
        </button>
      </aside>

      {/* Main content */}
      <main style={{ ...s.main, ...(isMobile ? s.mainMobile : {}) }}>{children}</main>
    </div>
  );
}

const s = {
  shell: { display: 'flex', minHeight: '100vh', fontFamily: 'system-ui,-apple-system,sans-serif', backgroundColor: '#162b35' },

  // Mobile top bar
  topbar: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    height: 56,
    backgroundColor: '#0e1c29',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 14px',
    zIndex: 70,
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  hamburgerBtn: {
    width: 38,
    height: 38,
    borderRadius: 8,
    border: 'none',
    backgroundColor: 'rgba(255,255,255,0.06)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  hamburgerIcon: { fontSize: 18, lineHeight: 1 },
  topbarBrand: { display: 'flex', alignItems: 'center', gap: 4 },

  backdrop: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 50,
  },

  sidebar: { width: 220, minHeight: '100vh', backgroundColor: '#0e1c29', display: 'flex', flexDirection: 'column', padding: '24px 0', position: 'sticky', top: 0, height: '100vh' },
  brand: { padding: '0 20px 28px', borderBottom: '1px solid rgba(90, 90, 90, 0.08)', marginBottom: 16 },
  brandPZ: { color: '#00D4FF', fontWeight: 900, fontSize: 20, letterSpacing: 0.5 },
  brandAdmin: { color: '#c3c3c3', fontSize: 13, fontWeight: 600, marginLeft: 6 },
  nav: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, padding: '0 10px' },
  navItem: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, color: '#8D93A6', fontSize: 14, fontWeight: 600, textDecoration: 'none', transition: 'all 0.15s' },
  navItemActive: { backgroundColor: '#00D4FF1a', color: '#00D4FF' },
  navDot: { fontSize: 10, color: '#c5c8d2' },
  navDotActive: { color: '#00D4FF' },
  signOut: { margin: '0 10px', padding: '10px 12px', backgroundColor: 'transparent', border: 'none', color: '#8D93A6', fontSize: 14, fontWeight: 600, textAlign: 'left', cursor: 'pointer', borderRadius: 8 },

  main: { flex: 1, padding: '32px 36px', overflowY: 'auto', overflowX: 'hidden', width: '100%', minWidth: 0 },
  mainMobile: { padding: '70px 16px 24px', },
};