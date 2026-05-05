import type { User, Client, Report, Photo, ReportVersion } from '@/types';

export function mapUserRow(row: any): User {
  return {
    userId: row.userId,
    email: row.email,
    fullName: row.fullName,
    organisation: row.organisation ?? undefined,
    createdAt: row.createdAt.toISOString(),
  };
}

export function mapClientRow(row: any): Client {
  return {
    clientId: row.clientId,
    userId: row.userId,
    clientName: row.clientName,
    contactEmail: row.contactEmail ?? undefined,
    createdAt: row.createdAt.toISOString(),
  };
}

export function mapReportRow(row: any): Report {
  return {
    reportId: row.reportId,
    clientId: row.clientId,
    userId: row.userId,
    title: row.title,
    template: row.template,
    surveyDate: row.surveyDate,
    status: row.status,
    version: row.version,
    summary: row.summary ?? undefined,
    closingRemarks: row.closingRemarks ?? undefined,
    createdAt: row.createdAt.toISOString(),
    exportedAt: row.exportedAt ? row.exportedAt.toISOString() : undefined,
  };
}

export function mapPhotoRow(row: any): Photo {
  return {
    photoId: row.photoId,
    reportId: row.reportId,
    fileName: row.fileName,
    fileSize: row.fileSize,
    fileUrl: row.fileUrl,
    category: row.category ?? undefined,
    fieldNote: row.fieldNote ?? undefined,
    caption: row.caption ?? undefined,
    finding: row.finding ?? undefined,
    recommendation: row.recommendation ?? undefined,
    sortOrder: row.sortOrder,
    status: row.status,
    uploadedAt: row.uploadedAt.toISOString(),
  };
}

export function mapReportVersionRow(row: any): ReportVersion {
  return {
    versionId: row.versionId,
    reportId: row.reportId,
    versionNumber: row.versionNumber,
    snapshotJson: row.snapshotJson as Record<string, unknown>,
    pdfUrl: row.pdfUrl ?? undefined,
    createdAt: row.createdAt.toISOString(),
  };
}
