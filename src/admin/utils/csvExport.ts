import { DemoSubmissionRecord } from '../../types/admin';

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  const sanitized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(sanitized)) {
    return `"${sanitized.replace(/"/g, '""')}"`;
  }
  return sanitized;
}

export function formatSubmissionDateTime(date: Date | null): string {
  if (!date) return 'Pending timestamp';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function exportSubmissionsToCsv(records: DemoSubmissionRecord[]): void {
  const headers = [
    'Submission ID',
    'Demo Profile',
    'Demo Profile Name',
    'Demo Contact',
    'Date of Birth',
    'Demo Points',
    'Status',
    'Submission Date & Time',
  ];

  const rows = records.map((record) => [
    escapeCsvCell(record.submissionId),
    escapeCsvCell(record.demoProfile),
    escapeCsvCell(record.profileName),
    escapeCsvCell(record.contact || '—'),
    escapeCsvCell(record.dateOfBirth || '—'),
    escapeCsvCell(record.points),
    escapeCsvCell(record.status),
    escapeCsvCell(record.createdAt ? record.createdAt.toISOString() : ''),
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `demo-submissions-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
