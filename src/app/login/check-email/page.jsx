export default function CheckEmailPage() {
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
      textAlign: 'center',
    }}>
      <div style={{ fontSize: '64px', marginBottom: '24px' }}>📬</div>

      <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#1b4332', margin: '0 0 12px' }}>
        Check your email
      </h1>

      <p style={{ fontSize: '14px', color: '#6b7280', maxWidth: '280px', lineHeight: 1.6, margin: 0 }}>
        We&rsquo;ve sent you a magic sign-in link. Tap it in your email app and
        you&rsquo;ll be signed in automatically.
      </p>

      <p style={{ marginTop: '24px', fontSize: '12px', color: '#6b7280' }}>
        Link expires in 15 minutes. Didn&rsquo;t get it?{' '}
        <a href="/login" style={{ color: '#2d6a4f', textDecoration: 'underline' }}>
          Try again
        </a>
        .
      </p>
    </div>
  );
}
