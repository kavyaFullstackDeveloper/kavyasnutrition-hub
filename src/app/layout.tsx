import type { Metadata, Viewport } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import TopHeader from '@/components/layout/TopHeader';
import BottomNav from '@/components/layout/BottomNav';
import GlobalFooter from '@/components/layout/GlobalFooter';
import PwaRegister from '@/components/layout/PwaRegister';
import { AuthProvider } from '@/context/AuthContext';
import { AccessProvider } from '@/context/AccessContext';
import { LanguageProvider } from '@/context/LanguageContext';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-playfair',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Kavyasnutrition Hub | Clinical Nutrition & Metabolic Wellness',
  description:
    'Global clinical nutrition, diabetes remission, PCOD fertility, postpartum recovery, and metabolic wellness PWA by Kavya Yadla & Dr. Kishore.',
  metadataBase: new URL('https://hub.kavyasnutrition.com'),
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Kavyasnutrition',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: '#1B3B2B',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${plusJakarta.variable}`}>
      <body className="bg-[#FAF8F5] text-[#1B3B2B] font-sans antialiased">
        <AuthProvider>
          <AccessProvider>
            <LanguageProvider>
              <TopHeader />
              <main className="min-h-screen">{children}</main>
              <GlobalFooter />
              <BottomNav />
              <PwaRegister />
            </LanguageProvider>
          </AccessProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
