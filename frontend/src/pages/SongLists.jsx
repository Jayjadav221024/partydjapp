import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BigButton, EnergyBars, ErrorText, Header, Page, Title } from '../components/ui.jsx';
import { api } from '../lib/api.js';

export function SongLists() {
  const [languages, setLanguages] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api('/songs/catalog').then((d) => setLanguages(d.languages)).catch((e) => setError(e.message));
  }, []);

  return (
    <Page>
      <Header />
      <Title sub="Everything in the library, by language and style.">Song lists</Title>
      <ErrorText>{error}</ErrorText>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {languages?.flatMap((l) =>
          l.genres.map((g) => (
            <Link key={l.name + g.name} to={`/songs/${encodeURIComponent(l.name)}/${encodeURIComponent(g.name)}`}
              className="rounded-3xl border-2 border-white/20 p-5 hover:border-lime">
              <span className="display block text-2xl">{l.name} {g.name}</span>
              <span className="text-white/60">{g.count} songs</span>
            </Link>
          ))
        )}
      </div>
    </Page>
  );
}

export function SongList() {
  const { language, genre } = useParams();
  const navigate = useNavigate();
  const [songs, setSongs] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api(`/songs?${new URLSearchParams({ language, genre })}`)
      .then((d) => setSongs(d.songs))
      .catch((e) => setError(e.message));
  }, [language, genre]);

  const title = `${language} ${genre}`;
  const answers = { languages: [language], genres: { [language]: [genre] }, artists: [], mood: 'peak', crowd: 'medium', title };
  return (
    <Page>
      <Header />
      <Link to="/songs" className="display text-2xl text-white/60 hover:text-white">← All lists</Link>
      <Title sub={songs ? `${songs.length} songs` : 'Loading…'}>{title}</Title>
      <ErrorText>{error}</ErrorText>
      <ol>
        {songs?.map((s) => (
          <li key={s._id} className="flex items-center gap-4 border-b-2 border-white/10 py-3">
            <div className="min-w-0 flex-1">
              <p className="display truncate text-2xl">{s.title}</p>
              <p className="truncate text-white/60">{s.artists.join(', ')}</p>
            </div>
            <EnergyBars value={s.energy} />
          </li>
        ))}
      </ol>
      {songs?.length > 0 && (
        <BigButton onClick={() => navigate('/', { state: { songs, answers } })} className="fixed right-5 bottom-5 left-5 sm:left-auto md:right-10">
          Play this list
        </BigButton>
      )}
    </Page>
  );
}
