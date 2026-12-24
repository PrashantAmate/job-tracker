import { useState } from 'react';
import { signIn } from './api.js';

export default function Login({ onDone }) {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn(mode, Object.fromEntries(new FormData(e.target)));
      onDone();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main>
      <h1>Job Tracker</h1>
      <form onSubmit={submit}>
        <input name="email" type="email" aria-label="Email" placeholder="Email" required />
        <input name="password" type="password" aria-label="Password" placeholder="Password"
          required minLength="8" maxLength="72" />
        <button disabled={busy}>{mode === 'login' ? 'Log in' : 'Create account'}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'New here? Create an account' : 'Have an account? Log in'}
      </button>
    </main>
  );
}
