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
    <main
      className="min-h-screen flex flex-col items-center justify-center px-6"
      style={{ background: 'var(--cream)', color: 'var(--text)' }}
    >
      {/* Logo / wordmark */}
      <div className="mb-8 text-center">
        <span
          className="font-bold text-4xl tracking-tight"
          style={{ color: 'var(--green-dark)' }}
        >
          Share
        </span>
        <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
          Give a little, change a lot.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm flex flex-col gap-4"
      >
        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold" style={{ color: 'var(--muted)' }}>
            Email address
          </span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
            placeholder="you@example.com"
            className="rounded-xl px-4 py-3 text-base outline-none"
            style={{
              background: '#fff',
              border: '1.5px solid #e5e7eb',
              color: 'var(--text)',
            }}
          />
        </label>

        {error && (
          <p className="text-sm text-red-600 text-center">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading || !email.trim()}
          className="rounded-xl py-3 font-semibold text-white transition-opacity active:scale-95"
          style={{
            background: 'var(--green-dark)',
            opacity: loading || !email.trim() ? 0.6 : 1,
          }}
        >
          {loading ? 'Sending…' : 'Send magic link'}
        </button>
      </form>

      <p className="mt-8 text-xs text-center" style={{ color: 'var(--muted)' }}>
        We&rsquo;ll email you a one-time sign-in link — no password needed.
      </p>
    </main>
  );
}
