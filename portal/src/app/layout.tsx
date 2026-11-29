import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LingoCards Portaal',
  description: 'Loo ja jaga keeleõppe kaardipakke lastele ja klassidele AI abiga.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="et">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}
