import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';

import './globals.css';

import {
  APP_NAME,
  CREATOR,
  CREATOR_LINK,
  META_DESCRIPTION,
  META_KEYWORDS,
  PUBLISHER,
} from '@/config';
import { RootProvider } from '@/providers/root-provider';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
};

export const generateMetadata = async (): Promise<Metadata> => {
  return {
    title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
    description: META_DESCRIPTION,
    keywords: META_KEYWORDS,
    publisher: PUBLISHER,
    creator: CREATOR,
    authors: [
      {
        name: CREATOR,
        url: CREATOR_LINK,
      },
    ],
    appleWebApp: {
      title: APP_NAME,
    },
    icons: {
      icon: [
        { url: '/favicons/favicon-96x96.png', sizes: '96x96' },
        { url: '/favicons/favicon-192x192.png', sizes: '192x192' },
        { url: '/favicons/favicon-512x512.png', sizes: '512x512' },
        { url: '/favicons/favicon.svg' },
      ],
      shortcut: ['/favicons/favicon.svg'],
      apple: [
        {
          url: '/favicons/favicon-192x192.png',
          sizes: '192x192',
          type: 'image/png',
        },
      ],
    },
    manifest: '/favicons/site.webmanifest',
    openGraph: {
      title: APP_NAME,
      description: META_DESCRIPTION,
      type: 'website',
      siteName: APP_NAME,
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: APP_NAME,
      description: META_DESCRIPTION,
    },
  };
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang='en'
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className='flex min-h-full flex-col bg-background text-foreground'>
        <RootProvider>{children}</RootProvider>
      </body>
    </html>
  );
}
