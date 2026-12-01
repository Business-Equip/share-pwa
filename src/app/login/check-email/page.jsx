export default function CheckEmailPage() {
  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
      style={{ background: 'var(--cream)', color: 'var(--text)' }}
    >
      <div className="text-6xl mb-6">📬</div>

      <h1 className="text-2xl font-bold mb-3" style={{ color: 'var(--green-dark)' }}>
        Check your email
      </h1>

      <p className="text-sm max-w-xs" style={{ color: 'var(--muted)' }}>
        We&rsquo;ve sent you a magic sign-in link. Tap it in your email app and
        you&rsquo;ll be signed in automatically.
      </p>

      <p className="mt-6 text-xs" style={{ color: 'var(--muted)' }}>
        Link expires in 15 minutes. Didn&rsquo;t get it?{' '}
        <a
          href="/login"
          className="underline"
          style={{ color: 'var(--green-dark)' }}
        >
          Try again
        </a>
        .
      </p>
    </main>
  );
}
