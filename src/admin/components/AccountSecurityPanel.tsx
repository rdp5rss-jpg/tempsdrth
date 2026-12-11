import { CheckCircle2, Eye, EyeOff, Info, KeyRound, Mail } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { AdminUserSession } from '../../types/admin';
import { updateAdminEmail, updateAdminPassword } from '../services/adminApi';

interface AccountSecurityPanelProps {
  session: AdminUserSession;
  onSessionUpdated: (nextSession: AdminUserSession) => void;
}

export function AccountSecurityPanel({ session, onSessionUpdated }: AccountSecurityPanelProps) {
  const [newEmail, setNewEmail] = useState('');
  const [emailCurrentPassword, setEmailCurrentPassword] = useState('');
  const [showEmailPassword, setShowEmailPassword] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [emailFeedback, setEmailFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const isEnvManaged = session.authMode === 'env';

  async function handleUpdateEmail(e: FormEvent) {
    e.preventDefault();
    const targetEmail = newEmail.trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      setEmailFeedback({ type: 'error', text: 'Please enter a valid new email address.' });
      return;
    }
    if (!emailCurrentPassword) {
      setEmailFeedback({ type: 'error', text: 'Please enter your current password to confirm.' });
      return;
    }

    setSavingEmail(true);
    setEmailFeedback(null);
    try {
      const updated = await updateAdminEmail(session.token, targetEmail, emailCurrentPassword);
      onSessionUpdated({
        ...session,
        email: updated.email,
        token: updated.token,
      });
      setNewEmail('');
      setEmailCurrentPassword('');
      setEmailFeedback({
        type: 'success',
        text: `Admin email updated to ${updated.email}.`,
      });
    } catch (err) {
      setEmailFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update email address.',
      });
    } finally {
      setSavingEmail(false);
    }
  }

  async function handleUpdatePassword(e: FormEvent) {
    e.preventDefault();
    if (!currentPassword) {
      setPasswordFeedback({ type: 'error', text: 'Please enter your current password.' });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordFeedback({ type: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }

    setSavingPassword(true);
    setPasswordFeedback(null);
    try {
      await updateAdminPassword(session.token, currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordFeedback({
        type: 'success',
        text: 'Admin password updated successfully.',
      });
    } catch (err) {
      setPasswordFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update password.',
      });
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="space-y-6">
      {isEnvManaged && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#F5DFC8] bg-[#FFF7ED] p-4 text-xs text-[#7C4A1E]">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#F47920]" aria-hidden="true" />
          <p>
            Admin credentials are currently set via server environment secrets (
            <span className="font-mono-code font-semibold">ADMIN_EMAIL</span> /{' '}
            <span className="font-mono-code font-semibold">ADMIN_PASSWORD</span>). Update them in Settings → Secrets to change your login.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Change Admin Email */}
        <section className="rounded-2xl border border-[#EAE0D5] bg-white p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF3E8] text-[#F47920]">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#26211D]">Change Admin Email</h2>
              <p className="text-xs text-[#695F56]">
                Current email: <strong className="text-[#26211D]">{session.email}</strong>
              </p>
            </div>
          </div>

          <form onSubmit={(e) => void handleUpdateEmail(e)} noValidate className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="sec-new-email" className="block text-xs font-semibold text-[#4D341E]">
                New Email Address *
              </label>
              <input
                id="sec-new-email"
                type="email"
                autoComplete="email"
                disabled={isEnvManaged}
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="new-admin@example.com"
                className="w-full min-h-[44px] rounded-xl border border-[#E2D8CE] bg-white px-3.5 text-sm text-[#26211D] disabled:bg-[#FAF6F1] focus:border-[#F47920] focus:outline-none focus:ring-2 focus:ring-[#F47920]/20"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="sec-email-pass" className="block text-xs font-semibold text-[#4D341E]">
                Current Password *
              </label>
              <div className="relative">
                <input
                  id="sec-email-pass"
                  type={showEmailPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  disabled={isEnvManaged}
                  value={emailCurrentPassword}
                  onChange={(e) => setEmailCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full min-h-[44px] rounded-xl border border-[#E2D8CE] bg-white pl-3.5 pr-11 text-sm text-[#26211D] disabled:bg-[#FAF6F1] focus:border-[#F47920] focus:outline-none focus:ring-2 focus:ring-[#F47920]/20"
                />
                <button
                  type="button"
                  disabled={isEnvManaged}
                  onClick={() => setShowEmailPassword((prev) => !prev)}
                  aria-label={showEmailPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-1.5 right-1.5 flex w-9 items-center justify-center rounded-lg text-[#7A6E63] hover:text-[#26211D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F47920] cursor-pointer"
                >
                  {showEmailPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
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
              disabled={savingEmail || isEnvManaged}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#F47920] px-5 text-sm font-semibold text-white hover:bg-[#E26710] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {savingEmail ? 'Saving...' : 'Update Email'}
            </button>
          </form>
        </section>

        {/* Change Admin Password */}
        <section className="rounded-2xl border border-[#EAE0D5] bg-white p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF3E8] text-[#F47920]">
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#26211D]">Change Password</h2>
                <p className="text-xs text-[#695F56]">
                  Confirm your current password to set a new one.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPasswords((prev) => !prev)}
              className="text-xs font-semibold text-[#9E5210] hover:text-[#F47920] cursor-pointer whitespace-nowrap"
            >
              {showPasswords ? 'Hide' : 'Show'}
            </button>
          </div>

          <form onSubmit={(e) => void handleUpdatePassword(e)} noValidate className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="sec-curr-pass" className="block text-xs font-semibold text-[#4D341E]">
                Current Password *
              </label>
              <input
                id="sec-curr-pass"
                type={showPasswords ? 'text' : 'password'}
                autoComplete="current-password"
                disabled={isEnvManaged}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full min-h-[44px] rounded-xl border border-[#E2D8CE] bg-white px-3.5 text-sm text-[#26211D] disabled:bg-[#FAF6F1] focus:border-[#F47920] focus:outline-none focus:ring-2 focus:ring-[#F47920]/20"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="sec-new-pass" className="block text-xs font-semibold text-[#4D341E]">
                New Password *
              </label>
              <input
                id="sec-new-pass"
                type={showPasswords ? 'text' : 'password'}
                autoComplete="new-password"
                disabled={isEnvManaged}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full min-h-[44px] rounded-xl border border-[#E2D8CE] bg-white px-3.5 text-sm text-[#26211D] disabled:bg-[#FAF6F1] focus:border-[#F47920] focus:outline-none focus:ring-2 focus:ring-[#F47920]/20"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="sec-confirm-pass" className="block text-xs font-semibold text-[#4D341E]">
                Confirm New Password *
              </label>
              <input
                id="sec-confirm-pass"
                type={showPasswords ? 'text' : 'password'}
                autoComplete="new-password"
                disabled={isEnvManaged}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full min-h-[44px] rounded-xl border border-[#E2D8CE] bg-white px-3.5 text-sm text-[#26211D] disabled:bg-[#FAF6F1] focus:border-[#F47920] focus:outline-none focus:ring-2 focus:ring-[#F47920]/20"
              />
            </div>

            {passwordFeedback && (
              <p
                role={passwordFeedback.type === 'error' ? 'alert' : 'status'}
                className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                  passwordFeedback.type === 'success'
                    ? 'bg-[#ECFDF3] text-[#15803D]'
                    : 'bg-[#FEF2F2] text-[#DC2626]'
                }`}
              >
                {passwordFeedback.type === 'success' && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{passwordFeedback.text}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={savingPassword || isEnvManaged}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#A8550C] px-5 text-sm font-semibold text-white hover:bg-[#8F4609] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {savingPassword ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
