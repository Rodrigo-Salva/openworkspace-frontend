import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: 'WorkSabero - Tu espacio de trabajo colaborativo',
  description:
    'Alternativa open-source a Notion construida con Next.js, Clean Architecture y backend en NestJS.',
  icons: {
    icon: '/worksabero.ico',
    shortcut: '/worksabero.ico',
    apple: '/worksabero-icon.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="h-full">
      <head>
        {/* Runs before hydration so a saved theme survives reload/login/logout without a flash of the other mode. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'){document.documentElement.classList.add('dark');document.documentElement.setAttribute('data-dark-mode','true');}else if(t==='light'){document.documentElement.classList.remove('dark');document.documentElement.removeAttribute('data-dark-mode');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="h-full bg-[var(--bg-body,#ffffff)] dark:bg-[#191919] text-[#21232a] dark:text-[#e9e9e7] font-sans antialiased">
        {children}
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}
