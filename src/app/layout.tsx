import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CalByete (CB) | カロリーをデジタルデータに変換',
  description: '摂取・消費カロリー(kcal)をKBからクエタバイト(QB)まで瞬時にデータ換算するWebアプリ。',
  openGraph: {
    title: 'CalByete (CB)',
    description: 'あなたのカロリーは何クエタバイト(QB)？Kcal → デジタルデータ変換機',
    siteName: 'CalByete',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CalByete (CB) | カロリーをデータ化',
    description: '摂取カロリーをKB〜QBまで換算してXでシェアしよう！',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className={`${inter.className} bg-slate-950 text-slate-100 antialiased`}>
        {children}
      </body>
    </html>
  );
}
