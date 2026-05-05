export type CategoryTag =
  | 'crop_health'
  | 'boundary_marker'
  | 'erosion'
  | 'infrastructure_damage';

export type ReportTemplate =
  | 'agriculture'
  | 'construction'
  | 'environmental';

export type ReportStatus = 'draft' | 'generated' | 'exported';
export type PhotoStatus = 'pending' | 'generated' | 'flagged';

export interface User {
  userId: string;
  email: string;
  fullName: string;
  organisation?: string;
  createdAt: string;
}

export interface Client {
  clientId: string;
  userId: string;
  clientName: string;
  contactEmail?: string;
  createdAt: string;
}

export interface Report {
  reportId: string;
  clientId: string;
  userId: string;
  title: string;
  template: ReportTemplate;
  surveyDate: string;
  status: ReportStatus;
  version: number;
  summary?: string;
  closingRemarks?: string;
  createdAt: string;
  exportedAt?: string;
}

export interface Photo {
  photoId: string;
  reportId: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  category?: CategoryTag;
  fieldNote?: string;
  caption?: string;
  finding?: string;
  recommendation?: string;
  sortOrder: number;
  status: PhotoStatus;
  uploadedAt: string;
}

export interface ReportVersion {
  versionId: string;
  reportId: string;
  versionNumber: number;
  snapshotJson: Record<string, unknown>;
  pdfUrl?: string;
  createdAt: string;
}
