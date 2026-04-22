import { useState } from 'react';
import { validateUser } from '../api';

export default function IdentityCheck({ onVerified }) {
  const [identifier, setIdentifier] = useState('');
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const val = identifier.trim();
    if (!val) { setError('Please enter your student code, email, or phone.'); return; }

    setLoading(true);
    setError('');
    try {
      const result = await validateUser(val);
      if (result.success) {
        onVerified(result.user);
      } else {
        setError(result.message || 'Not authorized.');
      }
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="screen">
      <p className="screen-title">Let's verify you 👋</p>
      <p className="screen-subtitle">
        Enter your student code, email address, or phone number to begin.
      </p>

      <form onSubmit={handleSubmit}>
        <input
          className="input-field"
          type="text"
          placeholder="e.g. STU1234 / you@email.com / 9876543210"
          value={identifier}
          onChange={e => { setIdentifier(e.target.value); setError(''); }}
          autoFocus
          autoComplete="off"
          inputMode="text"
        />
        <p className="input-hint">We use this to verify your enrollment only.</p>

        {error && <div className="alert alert-error">{error}</div>}

        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? <span className="spinner" /> : null}
          {loading ? 'Verifying…' : 'Start Feedback →'}
        </button>
      </form>

      <div style={{ marginTop: 'auto', paddingTop: 32, textAlign: 'center' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>
          🔒 Your response is confidential
        </span>
      </div>
    </div>
  );
}
