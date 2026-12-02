import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';
import { Toaster } from 'sonner';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Clarify - AI-Powered Smart Contract Platform',
  description: 'Complete DevOps solution for generating, testing, and deploying Clarity smart contracts on Stacks blockchain',
  keywords: [
    'Stacks',
    'Clarity',
    'Smart Contracts',
    'Blockchain',
    'AI',
    'Development Platform',
    'Web3',
    'TypeScript'
  ],
  authors: [{ name: 'Clarify Platform' }],
  creator: 'Clarify Platform',
  publisher: 'Clarify Platform',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://clarify.dev',
    siteName: 'Clarify Platform',
    title: 'Clarify - AI-Powered Smart Contract Platform',
    description: 'Complete DevOps solution for generating, testing, and deploying Clarity smart contracts on Stacks blockchain',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Clarify Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Clarify - AI-Powered Smart Contract Platform',
    description: 'Complete DevOps solution for generating, testing, and deploying Clarity smart contracts on Stacks blockchain',
    images: ['/og-image.png'],
    creator: '@ClarifyDev',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <Providers>
          <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
            <div className="relative z-10">
              {children}
            </div>
          </div>
          <Toaster 
            position="top-right"
            toastOptions={{
              style: {
                background: 'rgb(17 24 39)',
                border: '1px solid rgb(55 65 81)',
                color: 'rgb(243 244 246)',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
