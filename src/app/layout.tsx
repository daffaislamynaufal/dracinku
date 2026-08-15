import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Dracinku - Platform Nonton Short Drama China Gratis',
  description: 'Streaming Short Drama (Dracin) China dari DramaBox, ReelShort, ShortMax, NetShort, GoodShort terlengkap subtitle Indonesia.',
  keywords: ['dracin', 'short drama', 'dramabox', 'reelshort', 'shortmax', 'netshort', 'goodshort', 'nonton drama china'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="dark">
      <body className="min-h-screen flex flex-col bg-background text-foreground selection:bg-brand-500 selection:text-white">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
