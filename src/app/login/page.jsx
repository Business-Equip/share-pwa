'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { requestMagicLink } from '@/lib/api';

export default function LoginPage() {
  const router   = useRouter();
  const [email,   setEmail]   = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await requestMagicLink(email.trim());
      router.push('/login/check-email');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      background: '#f5f4f0',
      minHeight: '100vh',
      maxWidth: '420px',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0 24px',
    }}>
      {/* Logo */}
      <div style={{ marginBottom: '40px', textAlign: 'center' }}>
        <span style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontSize: '40px',
          color: '#2d6a4f',
          letterSpacing: '-0.5px',
          fontWeight: 400,
          display: 'block',
        }}>
          share
        </span>
        <p style={{ marginTop: '8px', fontSize: '14px', color: '#6b7280' }}>
          Give a little, change a lot.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label htmlFor="email" style={{ fontSize: '13px', fontWeight: 600, color: '#6b7280' }}>
            Email address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
            placeholder="you@example.com"
            style={{
              background: '#fff',
              border: '1.5px solid #e5e7eb',
              borderRadius: '12px',
              padding: '14px 16px',
              fontSize: '16px',
              color: '#1a1a1a',
              outline: 'none',
              width: '100%',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {error && (
          <p style={{ fontSize: '13px', color: '#dc2626', textAlign: 'center', margin: 0 }}>{error}</p>
        )}

        <button
          type="submit"
          disabled={loading || !email.trim()}
          style={{
            background: '#1b4332',
            color: '#fff',
            border: 'none',
            borderRadius: '12px',
            padding: '15px',
            fontSize: '15px',
            fontWeight: 700,
            cursor: loading || !email.trim() ? 'not-allowed' : 'pointer',
            opacity: loading || !email.trim() ? 0.6 : 1,
            transition: 'opacity 0.15s',
          }}
        >
          {loading ? 'Sending…' : 'Send magic link'}
        </button>
      </form>

      <p style={{ marginTop: '32px', fontSize: '12px', color: '#6b7280', textAlign: 'center' }}>
        We&rsquo;ll email you a one-time sign-in link — no password needed.
      </p>
    </div>
  );
}
