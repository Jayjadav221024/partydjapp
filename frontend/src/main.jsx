import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import '@fontsource/anton';
import '@fontsource-variable/inter';
import './index.css';
import { AuthProvider, useAuth } from './lib/auth.jsx';
import AddSong from './pages/AddSong.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import MySets from './pages/MySets.jsx';
import SongLists from './pages/SongLists.jsx';
import SongListDetail from './pages/SongListDetail.jsx';

function SignedIn({ children }) {
  const { user, ready } = useAuth();
  const { pathname } = useLocation();
  if (!ready) return null;
  return user ? children : <Navigate to="/login" state={{ from: pathname }} replace />;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/songs" element={<SongLists />} />
          <Route path="/songs/list/:slug" element={<SongListDetail mode="collection" />} />
          <Route path="/songs/:language" element={<SongListDetail mode="language" />} />
          <Route path="/songs/:language/:genre" element={<SongListDetail mode="genre" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/my-sets" element={<SignedIn><MySets /></SignedIn>} />
          <Route path="/add" element={<SignedIn><AddSong /></SignedIn>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>
);
