import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { COMPANY_NAME } from '@/lib/constants';
import { formatDate } from '@/lib/utils';
import type { Task } from '@/types';

export function generateMonthlyReport(tasks: Task[], monthLabel: string) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;

  // Header band
  doc.setFillColor(10, 10, 24);
  doc.rect(0, 0, pageWidth, 110, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(COMPANY_NAME, margin, 50);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(180, 180, 200);
  doc.text('Monthly Content Operations Report', margin, 70);
  doc.text(monthLabel, margin, 88);

  doc.setDrawColor(124, 58, 237);
  doc.setLineWidth(3);
  doc.line(0, 110, pageWidth, 110);

  const completed = tasks.filter((t) => t.status === 'done');
  const pending = tasks.filter((t) => t.status === 'pending');
  const inProgress = tasks.filter((t) => t.status === 'in_progress');
  const completionRate = tasks.length ? Math.round((completed.length / tasks.length) * 100) : 0;

  // Summary cards
  let y = 140;
  doc.setTextColor(20, 20, 30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Summary', margin, y);

  y += 14;
  const stats = [
    ['Total tasks', String(tasks.length)],
    ['Completed', String(completed.length)],
    ['In progress', String(inProgress.length)],
    ['Pending', String(pending.length)],
    ['Completion rate', `${completionRate}%`],
  ];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'plain',
    body: stats,
    styles: { fontSize: 10, cellPadding: 6 },
    columnStyles: {
      0: { fontStyle: 'bold', textColor: [90, 90, 110] },
      1: { fontStyle: 'bold', textColor: [124, 58, 237], halign: 'right' },
    },
  });

  const afterStatsY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(20, 20, 30);
  doc.text('Completed Tasks', margin, afterStatsY);

  autoTable(doc, {
    startY: afterStatsY + 10,
    margin: { left: margin, right: margin },
    head: [['Title', 'Category', 'Assigned To', 'Completed On']],
    body: completed.map((t) => [
      t.title,
      t.category,
      t.assignee?.username ?? 'Unassigned',
      t.completed_at ? formatDate(t.completed_at) : '—',
    ]),
    headStyles: { fillColor: [124, 58, 237], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [245, 243, 255] },
    styles: { fontSize: 9, cellPadding: 6 },
    theme: 'striped',
  });

  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 160);
    doc.text(`Generated on ${formatDate(new Date())} · ${COMPANY_NAME}`, margin, pageHeight - 24);
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin - 60, pageHeight - 24);
  }

  doc.save(`ContentFlow-Report-${monthLabel.replace(/\s+/g, '-')}.pdf`);
}
