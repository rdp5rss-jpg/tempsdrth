import {
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Database,
  Download,
  Eye,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  DateFilterPreset,
  DemoSubmissionRecord,
  SortDirection,
  SortField,
  SubmissionStatus,
} from '../../types/admin';
import { exportSubmissionsToCsv, formatSubmissionDateTime } from '../utils/csvExport';

interface SubmissionsTableProps {
  submissions: DemoSubmissionRecord[];
  loading: boolean;
  seeding: boolean;
  onSeedSample: () => Promise<void>;
  onOpenAddModal: () => void;
  onViewDetails: (record: DemoSubmissionRecord) => void;
  onRequestDelete: (record: DemoSubmissionRecord) => void;
  onToggleStatus: (record: DemoSubmissionRecord, nextStatus: SubmissionStatus) => Promise<void>;
  updatingId: string | null;
  onRefresh?: () => Promise<void>;
  refreshing?: boolean;
}

const PAGE_SIZE = 8;

function isSameCalendarDay(date: Date, target: Date): boolean {
  return (
    date.getFullYear() === target.getFullYear() &&
    date.getMonth() === target.getMonth() &&
    date.getDate() === target.getDate()
  );
}

export function SubmissionsTable({
  submissions,
  loading,
  seeding,
  onSeedSample,
  onOpenAddModal,
  onViewDetails,
  onRequestDelete,
  onToggleStatus,
  updatingId,
  onRefresh,
  refreshing = false,
}: SubmissionsTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | SubmissionStatus>('all');
  const [datePreset, setDatePreset] = useState<DateFilterPreset>('all');
  const [customDate, setCustomDate] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [page, setPage] = useState(1);

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const customDateTarget = customDate ? new Date(`${customDate}T00:00:00`) : null;

    const filtered = submissions.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }

      if (datePreset !== 'all') {
        if (!item.createdAt) return false;
        const itemDate = new Date(item.createdAt);
        if (Number.isNaN(itemDate.getTime())) return false;

        if (datePreset === 'today' && !isSameCalendarDay(itemDate, now)) {
          return false;
        }
        if (datePreset === 'last7days' && itemDate < sevenDaysAgo) {
          return false;
        }
        if (datePreset === 'custom' && customDateTarget && !isSameCalendarDay(itemDate, customDateTarget)) {
          return false;
        }
      }

      if (query) {
        const haystack = [
          item.submissionId,
          item.profileName,
          item.demoProfile,
          item.contact,
          item.magaa,
          item.status,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'createdAt') {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        comparison = timeA - timeB;
      } else if (sortField === 'profileName') {
        comparison = a.profileName.localeCompare(b.profileName);
      } else if (sortField === 'submissionId') {
        comparison = a.submissionId.localeCompare(b.submissionId);
      } else if (sortField === 'status') {
        comparison = a.status.localeCompare(b.status);
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [submissions, searchQuery, statusFilter, datePreset, customDate, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paginatedRows = filteredAndSorted.slice(startIdx, startIdx + PAGE_SIZE);

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'createdAt' ? 'desc' : 'asc');
    }
    setPage(1);
  }

  return (
    <section className="rounded-2xl border border-[#EAE0D5] bg-white overflow-hidden">
      {/* Toolbar */}
      <div className="border-b border-[#F1E9E0] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#26211D]">
              Demo Submissions
            </h2>
            <p className="text-xs text-[#695F56]">
              Non-sensitive fictional demo records saved on this device
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onRefresh && (
              <button
                type="button"
                disabled={refreshing}
                onClick={() => void onRefresh()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E2D8CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#4D341E] hover:bg-[#FAF6F1] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-[#F47920] ${refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            )}

            <button
              type="button"
              disabled={seeding}
              onClick={() => void onSeedSample()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E2D8CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#4D341E] hover:bg-[#FAF6F1] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Database className="h-3.5 w-3.5 text-[#F47920]" aria-hidden="true" />
              <span>{seeding ? 'Loading Sample...' : 'Load Sample Data'}</span>
            </button>

            <button
              type="button"
              disabled={filteredAndSorted.length === 0}
              onClick={() => exportSubmissionsToCsv(filteredAndSorted)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E2D8CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#4D341E] hover:bg-[#FAF6F1] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#F47920]" aria-hidden="true" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#F47920] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E26710] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Demo Entry</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8074]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search submissions"
              placeholder="Search ID, profile name, contact, or magaa..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[42px] rounded-xl border border-[#E2D8CE] bg-[#FFFCF9] pl-10 pr-3.5 text-sm text-[#26211D] placeholder:text-[#9A9087] focus:border-[#F47920] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F47920]/20"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | SubmissionStatus);
                setPage(1);
              }}
              className="w-full min-h-[42px] rounded-xl border border-[#E2D8CE] bg-[#FFFCF9] px-3 text-sm text-[#26211D] focus:border-[#F47920] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          <div className="lg:col-span-3 flex gap-2">
            <select
              aria-label="Filter by date"
              value={datePreset}
              onChange={(e) => {
                setDatePreset(e.target.value as DateFilterPreset);
                setPage(1);
              }}
              className="w-full min-h-[42px] rounded-xl border border-[#E2D8CE] bg-[#FFFCF9] px-3 text-sm text-[#26211D] focus:border-[#F47920] focus:outline-none"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="last7days">Last 7 Days</option>
              <option value="custom">Specific Date</option>
            </select>

            {datePreset === 'custom' && (
              <input
                type="date"
                aria-label="Select filter date"
                value={customDate}
                onChange={(e) => {
                  setCustomDate(e.target.value);
                  setPage(1);
                }}
                className="min-h-[42px] rounded-xl border border-[#E2D8CE] bg-white px-2.5 text-sm text-[#26211D] focus:border-[#F47920] focus:outline-none"
              />
            )}
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Sort submissions"
              value={`${sortField}:${sortDirection}`}
              onChange={(e) => {
                const [f, d] = e.target.value.split(':') as [SortField, SortDirection];
                setSortField(f);
                setSortDirection(d);
                setPage(1);
              }}
              className="w-full min-h-[42px] rounded-xl border border-[#E2D8CE] bg-[#FFFCF9] px-3 text-sm text-[#26211D] focus:border-[#F47920] focus:outline-none"
            >
              <option value="createdAt:desc">Newest First</option>
              <option value="createdAt:asc">Oldest First</option>
              <option value="profileName:asc">Name (A–Z)</option>
              <option value="profileName:desc">Name (Z–A)</option>
              <option value="submissionId:asc">ID (A–Z)</option>
              <option value="status:asc">Status (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="p-6 space-y-3" aria-busy="true" aria-label="Loading submissions">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-12 w-full animate-pulse rounded-xl bg-[#F7F1EA]"
            />
          ))}
        </div>
      ) : paginatedRows.length === 0 ? (
        <div className="p-10 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF3E8] text-[#F47920]">
            <Database className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#26211D]">
              {submissions.length === 0
                ? 'No demo submissions yet'
                : 'No matching submissions'}
            </h3>
            <p className="mx-auto max-w-sm text-xs text-[#695F56] leading-relaxed">
              {submissions.length === 0
                ? 'Populate the admin panel with sample fictional entries or add a custom demo record to get started.'
                : 'Try adjusting your search query, date filter, or status filter.'}
            </p>
          </div>
          {submissions.length === 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                disabled={seeding}
                onClick={() => void onSeedSample()}
                className="min-h-[42px] rounded-xl bg-[#F47920] px-5 py-2 text-xs font-semibold text-white hover:bg-[#E26710] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {seeding ? 'Loading Sample...' : 'Load Sample Submissions'}
              </button>
              <button
                type="button"
                onClick={onOpenAddModal}
                className="min-h-[42px] rounded-xl border border-[#E2D8CE] bg-white px-4 py-2 text-xs font-semibold text-[#4D341E] hover:bg-[#FAF6F1] transition-colors cursor-pointer"
              >
                Add Demo Entry
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFE6DC] bg-[#FAF6F1] text-xs font-semibold text-[#695F56]">
                  <th className="py-3 pl-5 pr-3">
                    <button
                      type="button"
                      onClick={() => handleSort('submissionId')}
                      className="inline-flex items-center gap-1 hover:text-[#26211D] cursor-pointer"
                    >
                      <span>Submission ID</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => handleSort('profileName')}
                      className="inline-flex items-center gap-1 hover:text-[#26211D] cursor-pointer"
                    >
                      <span>Demo Profile Name</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="py-3 px-3">Demo Contact</th>
                  <th className="py-3 px-3">Magaa</th>
                  <th className="py-3 px-3">Expected Salary</th>
                  <th className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => handleSort('createdAt')}
                      className="inline-flex items-center gap-1 hover:text-[#26211D] cursor-pointer"
                    >
                      <span>Submission Date & Time</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => handleSort('status')}
                      className="inline-flex items-center gap-1 hover:text-[#26211D] cursor-pointer"
                    >
                      <span>Status</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECE4] text-sm">
                {paginatedRows.map((record) => {
                  const isCompleted = record.status === 'completed';
                  const isUpdating = updatingId === record.submissionId;

                  return (
                    <tr
                      key={record.submissionId}
                      className="hover:bg-[#FFFBF6] transition-colors"
                    >
                      <td className="py-3.5 pl-5 pr-3 font-mono-code text-xs font-semibold text-[#4D341E] tabular-nums whitespace-nowrap">
                        {record.submissionId}
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-semibold text-[#26211D] leading-snug">
                          {record.profileName}
                        </p>
                        <p className="text-xs text-[#7A6E63]">{record.demoProfile}</p>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#5C5249]">
                        {record.contact || '—'}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#5C5249]">
                        {record.magaa || '—'}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#5C5249] tabular-nums">
                        {record.expectedSalary ? record.expectedSalary.toLocaleString() : '—'}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#5C5249] tabular-nums whitespace-nowrap">
                        {formatSubmissionDateTime(record.createdAt)}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            void onToggleStatus(
                              record,
                              isCompleted ? 'pending' : 'completed',
                            )
                          }
                          title="Click to toggle status"
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer hover:underline ${
                            isCompleted ? 'text-[#15803D]' : 'text-[#B45309]'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span className="capitalize">
                            {isUpdating ? 'Saving...' : record.status}
                          </span>
                        </button>
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onViewDetails(record)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2D8CE] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#4D341E] hover:border-[#F47920] hover:text-[#C2570B] transition-colors cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View Details</span>
                          </button>

                          <button
                            type="button"
                            aria-label={`Delete ${record.submissionId}`}
                            onClick={() => onRequestDelete(record)}
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#F0D9D9] bg-white text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden divide-y divide-[#F1E9E0]">
            {paginatedRows.map((record) => {
              const isCompleted = record.status === 'completed';
              return (
                <div key={record.submissionId} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono-code text-[11px] font-semibold text-[#8C8074] tabular-nums">
                        {record.submissionId}
                      </p>
                      <p className="text-sm font-semibold text-[#26211D] truncate">
                        {record.profileName}
                      </p>
                      <p className="text-xs text-[#695F56] truncate">{record.demoProfile}</p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                        isCompleted ? 'text-[#15803D]' : 'text-[#B45309]'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span className="capitalize">{record.status}</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#695F56]">
                    <span>{record.contact || 'No contact'}</span>
                    <span>Magaa: {record.magaa || '—'}</span>
                    <span>Salary: {record.expectedSalary ? record.expectedSalary.toLocaleString() : '—'}</span>
                    <span className="tabular-nums">{formatSubmissionDateTime(record.createdAt)}</span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onViewDetails(record)}
                      className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E2D8CE] bg-white px-3 text-xs font-semibold text-[#4D341E]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View Details</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDelete(record)}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#F0D9D9] bg-white text-[#DC2626]"
                      aria-label={`Delete ${record.submissionId}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1E9E0] bg-[#FFFCF9] px-5 py-3.5 text-xs text-[#695F56]">
            <p className="tabular-nums">
              Showing <strong className="text-[#26211D]">{startIdx + 1}</strong>–
              <strong className="text-[#26211D]">
                {Math.min(startIdx + PAGE_SIZE, filteredAndSorted.length)}
              </strong>{' '}
              of <strong className="text-[#26211D]">{filteredAndSorted.length}</strong>
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#E2D8CE] bg-white px-3 font-semibold text-[#4D341E] hover:bg-[#FAF6F1] disabled:opacity-45 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Prev</span>
              </button>

              <span className="px-2 font-mono-code tabular-nums text-[#26211D]">
                {safePage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#E2D8CE] bg-white px-3 font-semibold text-[#4D341E] hover:bg-[#FAF6F1] disabled:opacity-45 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
