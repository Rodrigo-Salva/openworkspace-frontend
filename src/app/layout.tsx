import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: 'OpenWorkspace - Tu espacio de trabajo colaborativo',
  description:
    'Alternativa open-source a Notion construida con Next.js, Clean Architecture y backend en NestJS.',
  icons: {
    icon: '/openworkspace.ico',
    shortcut: '/openworkspace.ico',
    apple: '/openworkspace.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="h-full">
      <body className="h-full bg-[var(--bg-body,#ffffff)] dark:bg-[#1a202c] text-[#21232a] dark:text-[#e4e8f5] font-sans antialiased">
        {children}
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}
