import { Eye, EyeOff, KeyRound, Lock, LogIn, Menu } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, useEffect, useState } from 'react';
import {
  AdminAuthMode,
  AdminUserSession,
  CreateSubmissionInput,
  DemoSubmissionRecord,
  SubmissionStatus,
} from '../types/admin';
import { AccountSecurityPanel } from './components/AccountSecurityPanel';
import { AddSubmissionModal } from './components/AddSubmissionModal';
import { AdminErrorBoundary } from './components/AdminErrorBoundary';
import { AdminSection, AdminSidebar } from './components/AdminSidebar';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { StatsCards } from './components/StatsCards';
import { SubmissionDetailsModal } from './components/SubmissionDetailsModal';
import { SubmissionsTable } from './components/SubmissionsTable';
import {
  claimAdminAccount,
  createDemoSubmission,
  deleteDemoSubmission,
  fetchAdminAuthStatus,
  fetchSubmissions,
  loginAdminAccount,
  seedSampleDemoSubmissions,
  updateSubmissionStatus,
} from './services/adminApi';

function AdminDashboardContent() {
  const [authReady, setAuthReady] = useState(false);
  const [authMode, setAuthMode] = useState<AdminAuthMode>('unclaimed');
  const [session, setSession] = useState<AdminUserSession | null>(null);
  const [authError, setAuthError] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [submissions, setSubmissions] = useState<DemoSubmissionRecord[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [actionError, setActionError] = useState('');

  const [selectedSubmission, setSelectedSubmission] = useState<DemoSubmissionRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DemoSubmissionRecord | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [savingNew, setSavingNew] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadStatus() {
      try {
        const status = await fetchAdminAuthStatus();
        if (active) {
          setAuthMode(status.mode);
        }
      } catch (err) {
        if (active) {
          setAuthError(err instanceof Error ? err.message : 'Unable to reach admin server.');
        }
      } finally {
        if (active) {
          setAuthReady(true);
        }
      }
    }
    void loadStatus();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!session) {
      setSubmissions([]);
      setLoadingSubmissions(false);
      return;
    }

    let active = true;
    setLoadingSubmissions(true);
    setActionError('');

    fetchSubmissions(session.token)
      .then((records) => {
        if (active) {
          setSubmissions(records);
        }
      })
      .catch((err) => {
        if (active) {
          setActionError(err instanceof Error ? err.message : 'Unable to load submissions.');
        }
      })
      .finally(() => {
        if (active) {
          setLoadingSubmissions(false);
        }
      });

    return () => {
      active = false;
    };
  }, [session?.token]);

  const [refreshing, setRefreshing] = useState(false);

  async function handleRefreshSubmissions() {
    if (!session) return;
    setRefreshing(true);
    setActionError('');
    try {
      const records = await fetchSubmissions(session.token);
      setSubmissions(records);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to refresh submissions.');
    } finally {
      setRefreshing(false);
    }
  }

  // Periodic live refresh every 6 seconds while the admin is active
  useEffect(() => {
    if (!session) return;
    const interval = setInterval(() => {
      fetchSubmissions(session.token)
        .then((records) => setSubmissions(records))
        .catch(() => {});
    }, 6000);
    return () => clearInterval(interval);
  }, [session?.token]);

  async function handleClaimSubmit(e: FormEvent) {
    e.preventDefault();
    const email = emailInput.trim();
    if (!email || !email.includes('@')) {
      setAuthError('Please enter a valid admin email address.');
      return;
    }
    if (passwordInput.length < 8) {
      setAuthError('Password must be at least 8 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Password and confirmation do not match.');
      return;
    }

    setAuthError('');
    setSubmittingAuth(true);
    try {
      const nextSession = await claimAdminAccount(email, passwordInput);
      setSession(nextSession);
      setAuthMode(nextSession.authMode);
      setPasswordInput('');
      setConfirmPasswordInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to complete admin setup.');
    } finally {
      setSubmittingAuth(false);
    }
  }

  async function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    const email = emailInput.trim();
    if (!email || !passwordInput) {
      setAuthError('Please enter both your admin email and password.');
      return;
    }

    setAuthError('');
    setSubmittingAuth(true);
    try {
      const nextSession = await loginAdminAccount(email, passwordInput);
      setSession(nextSession);
      setAuthMode(nextSession.authMode);
      setPasswordInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid admin email or password.');
    } finally {
      setSubmittingAuth(false);
    }
  }

  function handleSignOut() {
    setSession(null);
    setSubmissions([]);
    setSelectedSubmission(null);
    setDeleteTarget(null);
    setAuthError('');
    setActionError('');
  }

  async function handleToggleStatus(
    record: DemoSubmissionRecord,
    nextStatus: SubmissionStatus,
  ) {
    if (!session) return;
    setUpdatingId(record.submissionId);
    setActionError('');
    try {
      const updated = await updateSubmissionStatus(session.token, record.submissionId, nextStatus);
      setSubmissions((prev) =>
        prev.map((item) => (item.submissionId === updated.submissionId ? updated : item)),
      );
      setSelectedSubmission((prev) =>
        prev && prev.submissionId === updated.submissionId ? updated : prev,
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update status.');
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!session || !deleteTarget) return;
    setDeleting(true);
    setActionError('');
    try {
      await deleteDemoSubmission(session.token, deleteTarget.submissionId);
      setSubmissions((prev) =>
        prev.filter((item) => item.submissionId !== deleteTarget.submissionId),
      );
      if (selectedSubmission?.submissionId === deleteTarget.submissionId) {
        setSelectedSubmission(null);
      }
      setDeleteTarget(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete entry.');
    } finally {
      setDeleting(false);
    }
  }

  async function handleCreateSubmission(input: CreateSubmissionInput) {
    if (!session) return;
    setSavingNew(true);
    setActionError('');
    try {
      const created = await createDemoSubmission(session.token, input);
      setSubmissions((prev) => [created, ...prev]);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to create submission.');
      throw err;
    } finally {
      setSavingNew(false);
    }
  }

  async function handleSeedSample() {
    if (!session) return;
    setSeeding(true);
    setActionError('');
    try {
      const records = await seedSampleDemoSubmissions(session.token);
      setSubmissions(records);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to load sample data.');
    } finally {
      setSeeding(false);
    }
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF6F1] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-3 border-[#F47920]/25 border-t-[#F47920]" />
          <p className="text-sm font-medium text-[#695F56]">Loading admin console...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    const isFirstRunSetup = authMode === 'unclaimed';

    return (
      <div className="min-h-screen bg-[#FAF6F1] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-[24px] border border-[#EAE0D5] bg-white p-7 sm:p-8 shadow-[0_18px_48px_-16px_rgba(77,52,30,0.14)] space-y-5">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF3E8] text-[#F47920]">
              {isFirstRunSetup ? (
                <KeyRound className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Lock className="h-6 w-6" aria-hidden="true" />
              )}
            </div>

            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A8550C]">
              Laxmi Sunrise Demo
            </p>
            <h1 className="font-serif-brand text-2xl font-medium text-[#26211D]">
              {isFirstRunSetup ? 'Set Up Admin Access' : 'Admin Console Sign In'}
            </h1>
            <p className="text-sm text-[#695F56] leading-relaxed">
              {isFirstRunSetup
                ? 'Choose your administrator email and password to initialize the admin panel.'
                : 'Sign in with your administrator email and password to manage demo submissions.'}
            </p>
          </div>

          {authError && (
            <p role="alert" className="rounded-xl bg-[#FEF2F2] px-4 py-2.5 text-xs font-medium text-[#DC2626] text-center">
              {authError}
            </p>
          )}

          <form
            onSubmit={(e) => void (isFirstRunSetup ? handleClaimSubmit(e) : handleLoginSubmit(e))}
            noValidate
            className="space-y-3.5"
          >
            <div className="space-y-1">
              <label htmlFor="admin-login-email" className="block text-xs font-semibold text-[#4D341E]">
                Admin Email
              </label>
              <input
                id="admin-login-email"
                type="email"
                autoComplete="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter admin email"
                className="w-full min-h-[46px] rounded-xl border border-[#DCD3C9] bg-white px-3.5 text-sm text-[#26211D] placeholder:text-[#9A9087] focus:border-[#F47920] focus:outline-none focus:ring-2 focus:ring-[#F47920]/20"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="admin-login-password" className="block text-xs font-semibold text-[#4D341E]">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isFirstRunSetup ? 'new-password' : 'current-password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder={isFirstRunSetup ? 'Create password (8+ characters)' : 'Enter password'}
                  className="w-full min-h-[46px] rounded-xl border border-[#DCD3C9] bg-white pl-3.5 pr-11 text-sm text-[#26211D] placeholder:text-[#9A9087] focus:border-[#F47920] focus:outline-none focus:ring-2 focus:ring-[#F47920]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-1.5 right-1.5 flex w-9 items-center justify-center rounded-lg text-[#7A6E63] hover:text-[#26211D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F47920] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {isFirstRunSetup && (
              <div className="space-y-1">
                <label htmlFor="admin-confirm-password" className="block text-xs font-semibold text-[#4D341E]">
                  Confirm Password
                </label>
                <input
                  id="admin-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full min-h-[46px] rounded-xl border border-[#DCD3C9] bg-white px-3.5 text-sm text-[#26211D] placeholder:text-[#9A9087] focus:border-[#F47920] focus:outline-none focus:ring-2 focus:ring-[#F47920]/20"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submittingAuth}
              className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#F47920] px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-[#F47920]/25 hover:bg-[#E26710] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>
                {submittingAuth
                  ? isFirstRunSetup
                    ? 'Saving & Entering...'
                    : 'Signing in...'
                  : isFirstRunSetup
                    ? 'Save & Open Admin Panel'
                    : 'Sign In'}
              </span>
            </button>
          </form>

          <div className="pt-1 text-center">
            <a
              href="/"
              className="text-xs font-semibold text-[#695F56] hover:text-[#F47920] underline underline-offset-4"
            >
              Return to User
            </a>
          </div>
        </div>
      </div>
    );
  }

  const sectionTitles: Record<AdminSection, string> = {
    overview: 'Dashboard Overview',
    submissions: 'Submission Management',
    settings: 'Account Security',
  };

  return (
    <div className="min-h-screen bg-[#FAF6F1] flex">
      <AdminSidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        session={session}
        onSignOut={handleSignOut}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        totalCount={submissions.length}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#EAE0D5] bg-white/95 backdrop-blur-sm px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2D8CE] text-[#4D341E]"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <p className="text-xs font-medium text-[#8C8074]">
                Admin <span aria-hidden="true">/</span>{' '}
                <span className="text-[#A8550C] font-semibold">{sectionTitles[activeSection]}</span>
              </p>
              <h1 className="text-lg font-semibold text-[#26211D] truncate">
                {sectionTitles[activeSection]}
              </h1>
            </div>
          </div>

          <span className="hidden sm:inline-block text-xs font-medium text-[#7A6E63]">
            Non-sensitive demo records only
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {actionError && (
            <div role="alert" className="rounded-xl border border-[#F5C6C6] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#DC2626]">
              {actionError}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              {activeSection === 'overview' && (
                <>
                  <StatsCards submissions={submissions} />
                  <SubmissionsTable
                    submissions={submissions}
                    loading={loadingSubmissions}
                    seeding={seeding}
                    onSeedSample={handleSeedSample}
                    onOpenAddModal={() => setAddModalOpen(true)}
                    onViewDetails={setSelectedSubmission}
                    onRequestDelete={setDeleteTarget}
                    onToggleStatus={handleToggleStatus}
                    updatingId={updatingId}
                    onRefresh={handleRefreshSubmissions}
                    refreshing={refreshing}
                  />
                </>
              )}

              {activeSection === 'submissions' && (
                <SubmissionsTable
                  submissions={submissions}
                  loading={loadingSubmissions}
                  seeding={seeding}
                  onSeedSample={handleSeedSample}
                  onOpenAddModal={() => setAddModalOpen(true)}
                  onViewDetails={setSelectedSubmission}
                  onRequestDelete={setDeleteTarget}
                  onToggleStatus={handleToggleStatus}
                  updatingId={updatingId}
                  onRefresh={handleRefreshSubmissions}
                  refreshing={refreshing}
                />
              )}

              {activeSection === 'settings' && (
                <AccountSecurityPanel
                  session={session}
                  onSessionUpdated={(updated) => setSession(updated)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <SubmissionDetailsModal
        submission={selectedSubmission}
        onClose={() => setSelectedSubmission(null)}
        onToggleStatus={handleToggleStatus}
        updatingId={updatingId}
      />

      <DeleteConfirmModal
        submission={deleteTarget}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <AddSubmissionModal
        open={addModalOpen}
        saving={savingNew}
        onClose={() => setAddModalOpen(false)}
        onCreate={handleCreateSubmission}
      />
    </div>
  );
}

export default function AdminApp() {
  return (
    <AdminErrorBoundary>
      <AdminDashboardContent />
    </AdminErrorBoundary>
  );
}
