import {
  ExternalLink,
  FileSpreadsheet,
  KeyRound,
  LayoutDashboard,
  LogOut,
  X,
} from 'lucide-react';
import { AdminUserSession } from '../../types/admin';

export type AdminSection = 'overview' | 'submissions' | 'settings';

interface AdminSidebarProps {
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  session: AdminUserSession;
  onSignOut: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  totalCount: number;
}

export function AdminSidebar({
  activeSection,
  onSelectSection,
  session,
  onSignOut,
  mobileOpen,
  onCloseMobile,
  totalCount,
}: AdminSidebarProps) {
  const navItems: { id: AdminSection; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'submissions', label: 'Submissions', icon: FileSpreadsheet, count: totalCount },
    { id: 'settings', label: 'Account Security', icon: KeyRound },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-[#EAE0D5]">
      <div>
        <div className="flex items-center justify-between gap-3 px-5 py-5 border-b border-[#F1E9E0]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F47920] text-white font-serif-brand text-lg font-semibold">
              L
            </div>
            <div className="min-w-0">
              <p className="font-serif-brand text-base font-semibold text-[#26211D] truncate">
                Laxmi Sunrise Demo
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A8550C]">
                Admin Console
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-[#695F56] hover:bg-[#FAF5EF]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="p-3 space-y-1" aria-label="Admin sections">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full min-h-[44px] items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FFF3E8] text-[#C2570B] font-semibold'
                    : 'text-[#5C5249] hover:bg-[#FAF6F1] hover:text-[#26211D]'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? 'text-[#F47920]' : 'text-[#8C8074]'}`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span className="text-xs font-mono-code tabular-nums text-[#8C8074]">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-3 space-y-2 border-t border-[#F1E9E0]">
        <a
          href="/"
          className="flex w-full min-h-[42px] items-center justify-between rounded-xl px-3.5 py-2 text-xs font-semibold text-[#695F56] hover:bg-[#FAF6F1] hover:text-[#26211D] transition-colors"
        >
          <span>Open User Demo</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        <div className="rounded-xl bg-[#FAF6F1] p-3 space-y-2.5">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#26211D] truncate">
              Authorized Admin
            </p>
            <p className="text-[11px] text-[#695F56] truncate">{session.email}</p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full min-h-[38px] items-center justify-center gap-2 rounded-lg border border-[#E2D8CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#4D341E] hover:bg-[#FFF3E8] hover:border-[#F47920]/40 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/35 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
