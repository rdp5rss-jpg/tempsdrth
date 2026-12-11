import { DemoSubmissionRecord } from '../../types/admin';

export function formatSubmissionDateTime(dateVal: string | null): string {
  if (!dateVal) return '—';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return dateVal;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function exportSubmissionsToCsv(submissions: DemoSubmissionRecord[]): void {
  const headers = ['Submission ID', 'Demo Profile', 'Profile Name', 'Contact', 'Magaa', 'Date of Birth', 'Points', 'Expected Salary', 'Status', 'Submitted At'];
  const rows = submissions.map((s) => [
    s.submissionId,
    `"${s.demoProfile.replace(/"/g, '""')}"`,
    `"${s.profileName.replace(/"/g, '""')}"`,
    `"${s.contact.replace(/"/g, '""')}"`,
    `"${(s.magaa || '').replace(/"/g, '""')}"`,
    s.dateOfBirth,
    s.points,
    s.expectedSalary,
    s.status,
    s.createdAt ? new Date(s.createdAt).toISOString() : '',
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `laxmi_sunrise_device_submissions_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
