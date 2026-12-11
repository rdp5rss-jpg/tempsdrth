import { ShieldAlert } from 'lucide-react';
import { UiTextConfig } from '../types/demo';

interface DemoContextSidebarProps {
  config: UiTextConfig;
}

export function DemoContextSidebar({ config }: DemoContextSidebarProps) {
  return (
    <aside className="hidden lg:flex lg:col-span-5 flex-col justify-center space-y-7 pr-4">
      <div className="space-y-3">
        <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#A8550C]">
          {config.sidebar.eyebrow}
        </p>
        <h2 className="font-serif-brand text-3xl xl:text-[34px] font-medium leading-tight text-[#26211D] text-balance">
          {config.sidebar.heading}
        </h2>
        <p className="text-[15px] leading-relaxed text-[#5E544B] max-w-md">
          {config.sidebar.description}
        </p>
      </div>

      <div className="space-y-3 border-t border-[#E4DAD0] pt-6">
        <h3 className="text-xs font-bold tracking-[0.12em] uppercase text-[#7A6E63]">
          {config.sidebar.highlightsTitle}
        </h3>
        <ul className="space-y-2.5 text-sm text-[#4D341E]">
          {config.sidebar.highlights.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-0.5 text-xs font-bold tabular-nums text-[#F47920]">
                0{idx + 1}.
              </span>
              <span className="leading-snug">{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-[#E7D6C4] bg-[#FFF8F0] p-4 space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9E5210]">
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{config.sidebar.safetyTitle}</span>
        </div>
        <p className="text-xs leading-relaxed text-[#695F56]">
          {config.sidebar.safetyBody}
        </p>
      </div>
    </aside>
  );
}
