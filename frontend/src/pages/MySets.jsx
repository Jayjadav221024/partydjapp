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
      <Title eyebrow="Library" sub={`Signed in as ${user.name}`}>My sets</Title>
      <div className="mb-7 flex flex-wrap gap-2.5">
        <Pill onClick={() => navigate('/add')}>+ Add a song</Pill>
        <Pill onClick={() => { signOut(); navigate('/'); }}>Sign out</Pill>
      </div>
      <ErrorText>{error}</ErrorText>
      {sets?.length === 0 && (
        <p className="text-base text-white/60">Nothing saved yet. <Link to="/" className="text-lime underline">Build a set</Link> and click Save set while it plays.</p>
      )}
      <ul className="space-y-3">
        {sets?.map((set) => (
          <li key={set._id} className="panel flex flex-wrap items-center gap-4 rounded-2xl p-5 transition-colors hover:border-lime/50">
            <div className="min-w-0 flex-1">
              <p className="display text-2xl">{set.name}</p>
              <p className="text-sm text-white/60">{set.songs.length} songs · {new Date(set.createdAt).toLocaleDateString()}</p>
            </div>
            <Pill active onClick={() => navigate('/', { state: { songs: set.songs, answers: { languages: [], genres: {}, artists: [], ...set.answers, title: set.name } } })}>Play</Pill>
            <Pill onClick={() => remove(set)}>Delete</Pill>
          </li>
        ))}
      </ul>
    </Page>
  );
}
