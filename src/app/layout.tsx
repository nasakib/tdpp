import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'tDPP — The Deliberative Political Party',
  description:
    'Civic operating system mapping shared ethical baselines, Red/Blue Battery polarity, Purple Policy-vs-Empathy balance, steelmanned Research Gauges, falsifiability triggers, and immutable Tree-Ring history.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const faviconSvg = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#090b10"/><circle cx="16" cy="16" r="11" fill="none" stroke="#9333ea" stroke-width="2" opacity="0.85"/><circle cx="16" cy="16" r="7" fill="none" stroke="#3b82f6" stroke-width="1.6" opacity="0.75"/><circle cx="16" cy="16" r="3.2" fill="#e5484d"/></svg>`
  );

  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" type="image/svg+xml" href={`data:image/svg+xml,${faviconSvg}`} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#090b10] text-slate-100 antialiased selection:bg-purple-500/30 selection:text-purple-100">
        {children}
      </body>
    </html>
  );
}
