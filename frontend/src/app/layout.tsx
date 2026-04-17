import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';

export const metadata: Metadata = {
  title: 'Datalysis | Commercial Dashboard',
  description: 'E-commerce sales intelligence platform for LATAM',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-surface text-slate-100 min-h-screen">
        {/* Desktop sidebar (hidden on mobile) */}
        <Sidebar />
        {/* Main content shifted right on desktop */}
        <div className="flex flex-col min-h-screen lg:pl-64 transition-all duration-300">
          <TopBar />
          <main className="flex-1 p-4 md:p-6 lg:p-8 animate-fade-in">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
