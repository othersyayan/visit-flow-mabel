import type { Metadata } from 'next';
import { Geist, Geist_Mono, Montserrat, Figtree } from 'next/font/google';

import './globals.css';
import { cn } from '@/lib/utils';

import { AuthProvider } from '@/components/providers/auth-provider';
import { QueryProvider } from '@/components/providers/query-provider';

const figtreeHeading = Figtree({
  subsets: ['latin'],
  variable: '--font-heading',
});

const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-sans' });

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Visit Flow — Sales Visit Planning & Tracking',
  description: 'Manajemen rencana dan pencatatan kunjungan lapangan B2G & B2B',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={cn(
        'h-full',
        'antialiased',
        geistSans.variable,
        geistMono.variable,
        'font-sans',
        montserrat.variable,
        figtreeHeading.variable,
      )}
    >
      <body className="min-h-full flex flex-col">
        <QueryProvider>
          <AuthProvider>{children}</AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
