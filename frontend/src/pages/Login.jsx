import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BigButton, ErrorText, Field, Header, Page, Title } from '../components/ui.jsx';
import { useAuth } from '../lib/auth.jsx';

export default function Login() {
  const { authenticate } = useAuth();
  const navigate = useNavigate();
  const back = useLocation().state?.from ?? '/';
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isNew = mode === 'register';

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await authenticate(mode, Object.fromEntries(new FormData(e.target)));
      navigate(back, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Page className="max-w-xl">
      <Header />
      <Title sub="Save your sets and add your own songs.">{isNew ? 'Create account' : 'Welcome back'}</Title>
      <form onSubmit={submit} className="space-y-5">
        {isNew && <Field label="Name" name="name" autoComplete="name" required maxLength={60} />}
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" required minLength={isNew ? 8 : undefined}
          autoComplete={isNew ? 'new-password' : 'current-password'} />
        <ErrorText>{error}</ErrorText>
        <BigButton type="submit" disabled={busy} className="w-full">{isNew ? 'Sign up' : 'Sign in'}</BigButton>
      </form>
      <button type="button" onClick={() => { setMode(isNew ? 'login' : 'register'); setError(''); }} className="mt-6 text-lg text-white/60 underline">
        {isNew ? 'I already have an account' : 'Create a new account'}
      </button>
    </Page>
  );
}
