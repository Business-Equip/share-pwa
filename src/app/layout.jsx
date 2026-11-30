import './globals.css';

export const metadata = {
  title: 'Share — Give as you go',
  description: 'Skip a coffee, give to a cause.',
  manifest: '/manifest.json',
  themeColor: '#1b4332',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Share',
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body className="min-h-screen" style={{ background: 'var(--cream)' }}>
        {children}
      </body>
    </html>
  );
}
