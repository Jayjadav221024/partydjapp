import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ErrorText, Header, Page, Pill, Title } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';

export default function MySets() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [sets, setSets] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api('/sets').then((d) => setSets(d.sets)).catch((e) => setError(e.message));
  }, []);

  const remove = async (set) => {
    if (!window.confirm(`Delete "${set.name}"?`)) return;
    try {
      await api(`/sets/${set._id}`, { method: 'DELETE' });
      setSets(sets.filter((x) => x !== set));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <Page>
      <Header />
      <Title sub={`Signed in as ${user.name}`}>My sets</Title>
      <div className="mb-8 flex flex-wrap gap-3">
        <Pill onClick={() => navigate('/add')}>+ Add a song</Pill>
        <Pill onClick={() => { signOut(); navigate('/'); }}>Sign out</Pill>
      </div>
      <ErrorText>{error}</ErrorText>
      {sets?.length === 0 && (
        <p className="text-xl text-white/60">Nothing saved yet. <Link to="/" className="text-lime underline">Build a set</Link> and press Save set while it plays.</p>
      )}
      <ul className="space-y-4">
        {sets?.map((set) => (
          <li key={set._id} className="flex flex-wrap items-center gap-4 rounded-3xl border-2 border-white/20 p-5">
            <div className="min-w-0 flex-1">
              <p className="display text-2xl">{set.name}</p>
              <p className="text-white/60">{set.songs.length} songs · {new Date(set.createdAt).toLocaleDateString()}</p>
            </div>
            <Pill active onClick={() => navigate('/', { state: { songs: set.songs, answers: { languages: [], genres: {}, artists: [], ...set.answers, title: set.name } } })}>Play</Pill>
            <Pill onClick={() => remove(set)}>Delete</Pill>
          </li>
        ))}
      </ul>
    </Page>
  );
}
