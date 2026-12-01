'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { verifyMagicLink } from '@/lib/api';

function VerifyContent() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState('verifying'); // 'verifying' | 'error'
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      setStatus('error');
      setMessage('No sign-in token found in the link. Please request a new one.');
      return;
    }

    verifyMagicLink(token)
      .then(() => {
        // JWT is now stored by verifyMagicLink → redirect home.
        router.replace('/');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(
          err.message === 'Invalid or expired token'
            ? 'This link has expired or already been used. Please request a new one.'
            : err.message || 'Sign-in failed. Please try again.',
        );
      });
  }, [router, searchParams]);

  if (status === 'verifying') {
    return (
      <main
        className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
        style={{ background: 'var(--cream)', color: 'var(--text)' }}
      >
        <div className="text-5xl mb-6 animate-pulse">🔑</div>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Signing you in…
        </p>
      </main>
    );
  }

  // Error state
  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
      style={{ background: 'var(--cream)', color: 'var(--text)' }}
    >
      <div className="text-5xl mb-6">⚠️</div>
      <h1 className="text-xl font-bold mb-3" style={{ color: 'var(--green-dark)' }}>
        Sign-in failed
      </h1>
      <p className="text-sm max-w-xs mb-6" style={{ color: 'var(--muted)' }}>
        {message}
      </p>
      <a
        href="/login"
        className="rounded-xl px-6 py-3 font-semibold text-white"
        style={{ background: 'var(--green-dark)' }}
      >
        Back to sign in
      </a>
    </main>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <main
          className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
          style={{ background: 'var(--cream)', color: 'var(--text)' }}
        >
          <div className="text-5xl mb-6 animate-pulse">🔑</div>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            Signing you in…
          </p>
        </main>
      }
    >
      <VerifyContent />
    </Suspense>
  );
}
