import { CheckCircle2, Mail } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface AccountSecurityPanelProps {
  adminEmail: string;
  onEmailUpdated: (email: string) => void;
}

export function AccountSecurityPanel({ adminEmail, onEmailUpdated }: AccountSecurityPanelProps) {
  const [newEmail, setNewEmail] = useState('');
  const [emailFeedback, setEmailFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  function handleUpdateEmail(e: FormEvent) {
    e.preventDefault();
    const target = newEmail.trim();
    if (!target || !target.includes('@')) {
      setEmailFeedback({ type: 'error', text: 'Please enter a valid new email address.' });
      return;
    }

    onEmailUpdated(target);
    setNewEmail('');
    setEmailFeedback({
      type: 'success',
      text: `Admin email updated to ${target} on this device.`,
    });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#EAE0D5] bg-white p-6 space-y-5 max-w-xl">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF3E8] text-[#F47920]">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#26211D]">Device Admin Email</h2>
            <p className="text-xs text-[#695F56]">
              Current device email: <strong className="text-[#26211D]">{adminEmail}</strong>
            </p>
          </div>
        </div>

        <form onSubmit={handleUpdateEmail} noValidate className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="sec-new-email" className="block text-xs font-semibold text-[#4D341E]">
              New Admin Email *
            </label>
            <input
              id="sec-new-email"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="admin@mail.com"
              className="w-full min-h-[44px] rounded-xl border border-[#E2D8CE] bg-white px-3.5 text-sm text-[#26211D] focus:border-[#F47920] focus:outline-none"
            />
          </div>

          {emailFeedback && (
            <p
              role={emailFeedback.type === 'error' ? 'alert' : 'status'}
              className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                emailFeedback.type === 'success'
                  ? 'bg-[#ECFDF3] text-[#15803D]'
                  : 'bg-[#FEF2F2] text-[#DC2626]'
              }`}
            >
              {emailFeedback.type === 'success' && (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <span>{emailFeedback.text}</span>
            </p>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#F47920] px-5 text-sm font-semibold text-white hover:bg-[#E26710] transition-colors cursor-pointer"
          >
            Update Admin Email
          </button>
        </form>
      </section>
    </div>
  );
}
