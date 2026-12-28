import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Player from '../components/Player.jsx';
import Review from '../components/Review.jsx';
import Wizard from '../components/Wizard.jsx';
import { api } from '../lib/api.js';
import { withMyCues } from '../lib/cues.js';

const EMPTY = { languages: [], genres: {}, artists: [] };

export default function Home() {
  // Song lists and saved sets open here with their songs already chosen.
  const preset = useLocation().state;
  const [answers, setAnswers] = useState(preset?.answers ?? EMPTY);
  const [songs, setSongs] = useState(() => withMyCues(preset?.songs ?? []));
  const [phase, setPhase] = useState(
    preset?.songs?.length ? (preset.startNow ? 'player' : 'review') : 'wizard'
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const build = async (body) => {
    setBusy(true);
    setError('');
    try {
      const d = await api('/sets/generate', { method: 'POST', body });
      setSongs(withMyCues(d.songs));
      setPhase('review');
      window.scrollTo(0, 0);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const restart = () => {
    setAnswers({ ...EMPTY, ...answers, title: undefined });
    setPhase('wizard');
  };

  if (phase === 'player') return <Player answers={answers} songs={songs} onExit={restart} />;
  if (phase === 'review') {
    return <Review answers={answers} songs={songs} setSongs={setSongs} onPlay={() => setPhase('player')} onBack={restart} />;
  }
  return <Wizard answers={answers} setAnswers={setAnswers} onDone={build} busy={busy} error={error} />;
}
