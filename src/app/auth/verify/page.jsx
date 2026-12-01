'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { verifyMagicLink } from '@/lib/api';

function VerifyContent() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const [status,  setStatus]  = useState('verifying'); // 'verifying' | 'error'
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

  const centered = {
    background: '#f5f4f0',
    minHeight: '100vh',
    maxWidth: '420px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 24px',
    textAlign: 'center',
  };

  if (status === 'verifying') {
    return (
      <div style={centered}>
        <div style={{ fontSize: '52px', marginBottom: '24px', animation: 'pulse 1.5s infinite' }}>🔑</div>
        <p style={{ fontSize: '14px', color: '#6b7280' }}>Signing you in…</p>
      </div>
    );
  }

  return (
    <div style={centered}>
      <div style={{ fontSize: '52px', marginBottom: '24px' }}>⚠️</div>
      <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#1b4332', margin: '0 0 12px' }}>
        Sign-in failed
      </h1>
      <p style={{ fontSize: '14px', color: '#6b7280', maxWidth: '280px', lineHeight: 1.6, margin: '0 0 24px' }}>
        {message}
      </p>
      <a
        href="/login"
        style={{
          display: 'inline-block',
          background: '#1b4332',
          color: '#fff',
          textDecoration: 'none',
          padding: '14px 28px',
          borderRadius: '12px',
          fontWeight: 700,
          fontSize: '15px',
        }}
      >
        Back to sign in
      </a>
    </div>
  );
}

const spinnerStyle = (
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
    textAlign: 'center',
  }}>
    <div style={{ fontSize: '52px', marginBottom: '24px' }}>🔑</div>
    <p style={{ fontSize: '14px', color: '#6b7280' }}>Signing you in…</p>
  </div>
);

export default function VerifyPage() {
  return (
    <Suspense fallback={spinnerStyle}>
      <VerifyContent />
    </Suspense>
  );
}
