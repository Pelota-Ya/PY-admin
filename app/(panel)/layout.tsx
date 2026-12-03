import { MobileNav } from '@/components/layout/mobile-nav';
import { SessionBar } from '@/components/layout/session-bar';
import { Sidebar } from '@/components/layout/sidebar';

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <SessionBar />
        <MobileNav />
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
