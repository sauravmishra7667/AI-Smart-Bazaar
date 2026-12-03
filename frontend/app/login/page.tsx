'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const DEMO_EMAIL = 'demo@smartbazaar.test';
const DEMO_PASSWORD = 'BazaarDemo123!';

type LoginResponse = {
  access_token: string;
  token_type: string;
  role: string;
  email: string;
};

function isLoginResponse(value: unknown): value is LoginResponse {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const response = value as Record<string, unknown>;
  return typeof response.access_token === 'string'
    && typeof response.token_type === 'string'
    && typeof response.role === 'string'
    && typeof response.email === 'string';
}

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new Error(`Sign-in failed with HTTP ${response.status}.`);
      }

      if (!response.ok) {
        const detail = typeof payload === 'object' && payload !== null
          ? (payload as Record<string, unknown>).detail
          : null;
        throw new Error(typeof detail === 'string' ? detail : `Sign-in failed with HTTP ${response.status}.`);
      }

      if (!isLoginResponse(payload)) {
        throw new Error('The sign-in service returned an unexpected response.');
      }

      window.localStorage.setItem('ai-smart-bazaar-token', payload.access_token);
      router.push('/products');
    } catch (submitError) {
      setError(submitError instanceof Error
        ? submitError.message
        : 'Unable to sign in. Check that the API is running and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container" style={{ padding: '70px 24px', maxWidth: 620 }}>
      <h1>Welcome back</h1>
      <p className="muted">Sign in to AI Smart Bazaar.</p>

      <div className="card" style={{ padding: 24 }}>
        <p style={{ marginTop: 0 }}>
          <strong>Public demo login</strong>
          <br />
          Email: <code>{DEMO_EMAIL}</code>
          <br />
          Password: <code>{DEMO_PASSWORD}</code>
        </p>
        <p className="muted" style={{ fontSize: 13 }}>
          These public demo credentials are for testing only, not for protecting production data.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
          <input
            type="email"
            autoComplete="username"
            required
            aria-label="Email"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            style={{ padding: 13, border: '1px solid #ddd', borderRadius: 9 }}
          />
          <input
            type="password"
            autoComplete="current-password"
            required
            aria-label="Password"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            style={{ padding: 13, border: '1px solid #ddd', borderRadius: 9 }}
          />
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
          {error && <p role="alert" style={{ color: '#b42318', margin: 0 }}>{error}</p>}
        </form>
      </div>
    </main>
  );
}
