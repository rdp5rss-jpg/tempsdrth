import { CalendarCheck, CheckCircle2, Clock, Layers } from 'lucide-react';
import { DemoSubmissionRecord } from '../../types/admin';

interface StatsCardsProps {
  submissions: DemoSubmissionRecord[];
}

function isSameLocalDay(dateStr: string | null, target: Date): boolean {
  if (!dateStr) return false;
  const a = new Date(dateStr);
  if (Number.isNaN(a.getTime())) return false;
  return (
    a.getFullYear() === target.getFullYear() &&
    a.getMonth() === target.getMonth() &&
    a.getDate() === target.getDate()
  );
}

export function StatsCards({ submissions }: StatsCardsProps) {
  const now = new Date();
  const totalCount = submissions.length;
  const todaysCount = submissions.filter((s) => isSameLocalDay(s.createdAt, now)).length;
  const completedCount = submissions.filter((s) => s.status === 'completed').length;
  const pendingCount = submissions.filter((s) => s.status === 'pending').length;

  const cards = [
    {
      label: 'Total Demo Submissions',
      value: totalCount,
      detail: 'All recorded demo entries',
      icon: Layers,
      accentClass: 'bg-[#FFF3E8] text-[#F47920]',
    },
    {
      label: "Today's Submissions",
      value: todaysCount,
      detail: 'Submitted today (local time)',
      icon: CalendarCheck,
      accentClass: 'bg-[#FFF6EB] text-[#C2570B]',
    },
    {
      label: 'Completed Submissions',
      value: completedCount,
      detail: 'Finished mock workflow',
      icon: CheckCircle2,
      accentClass: 'bg-[#ECFDF3] text-[#15803D]',
    },
    {
      label: 'Pending Submissions',
      value: pendingCount,
      detail: 'Awaiting completion review',
      icon: Clock,
      accentClass: 'bg-[#FEF3C7] text-[#B45309]',
    },
  ];

  return (
    <section
      aria-label="Dashboard overview statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-[#EAE0D5] bg-white p-5 transition-colors hover:border-[#DFCBB8]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#695F56]">{card.label}</p>
                <p className="text-3xl font-bold tracking-tight text-[#26211D] tabular-nums">
                  {card.value.toLocaleString()}
                </p>
              </div>
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.accentClass}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-xs text-[#8C8074]">{card.detail}</p>
          </div>
        );
      })}
    </section>
  );
}
