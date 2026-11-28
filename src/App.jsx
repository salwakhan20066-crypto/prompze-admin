import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import { ToastProvider } from './components/Toast';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Prompts from './pages/Prompts';
import AddPost from './pages/AddPost';
import EditPost from './pages/EditPost';
import BulkAdd from './pages/BulkAdd';
import Categories from './pages/Categories';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

function Guard({ user, children }) {
  return user ? children : <Navigate to="/" replace />;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => { setUser(u); setChecking(false); });
    return unsub;
  }, []);

  if (checking) return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f6fa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#9ca3af', fontFamily: 'system-ui' }}>Loading...</p>
    </div>
  );

  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
          <Route path="/dashboard"  element={<Guard user={user}><Dashboard /></Guard>} />
          <Route path="/prompts"    element={<Guard user={user}><Prompts /></Guard>} />
          <Route path="/add"        element={<Guard user={user}><AddPost /></Guard>} />
          <Route path="/edit/:id"   element={<Guard user={user}><EditPost /></Guard>} />
          <Route path="/bulk-add"   element={<Guard user={user}><BulkAdd /></Guard>} />
          <Route path="/categories" element={<Guard user={user}><Categories /></Guard>} />
          <Route path="/analytics"  element={<Guard user={user}><Analytics /></Guard>} />
          <Route path="/settings"   element={<Guard user={user}><Settings /></Guard>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}