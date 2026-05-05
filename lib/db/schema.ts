import { pgTable, uuid, varchar, text, timestamp, integer, date, jsonb } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// Users table
export const users = pgTable('users', {
  userId: uuid('user_id').primaryKey().default(sql`gen_random_uuid()`),
  email: varchar('email', { length: 255 }).unique().notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  fullName: varchar('full_name', { length: 255 }).notNull(),
  organisation: varchar('organisation', { length: 255 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  lastLogin: timestamp('last_login'),
});

// Clients table
export const clients = pgTable('clients', {
  clientId: uuid('client_id').primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid('user_id').notNull().references(() => users.userId, { onDelete: 'cascade' }),
  clientName: varchar('client_name', { length: 255 }).notNull(),
  contactEmail: varchar('contact_email', { length: 255 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Reports table
export const reports = pgTable('reports', {
  reportId: uuid('report_id').primaryKey().default(sql`gen_random_uuid()`),
  clientId: uuid('client_id').notNull().references(() => clients.clientId, { onDelete: 'restrict' }),
  userId: uuid('user_id').notNull().references(() => users.userId, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  template: varchar('template', { length: 50 }).notNull(), // CHECK constraint handled in DB/Zod
  surveyDate: date('survey_date').notNull(),
  status: varchar('status', { length: 50 }).notNull().default('draft'), // CHECK constraint handled in DB/Zod
  version: integer('version').notNull().default(1),
  summary: text('summary'),
  closingRemarks: text('closing_remarks'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  exportedAt: timestamp('exported_at'),
});

// Photos table
export const photos = pgTable('photos', {
  photoId: uuid('photo_id').primaryKey().default(sql`gen_random_uuid()`),
  reportId: uuid('report_id').notNull().references(() => reports.reportId, { onDelete: 'cascade' }),
  fileName: varchar('file_name', { length: 255 }).notNull(),
  fileSize: integer('file_size').notNull(),
  fileUrl: varchar('file_url', { length: 1024 }).notNull(),
  category: varchar('category', { length: 50 }), // CHECK constraint handled in DB/Zod
  fieldNote: varchar('field_note', { length: 300 }),
  caption: text('caption'),
  finding: text('finding'),
  recommendation: text('recommendation'),
  sortOrder: integer('sort_order').notNull().default(0),
  status: varchar('status', { length: 50 }).notNull().default('pending'), // CHECK constraint handled in DB/Zod
  uploadedAt: timestamp('uploaded_at').notNull().defaultNow(),
});

// Report Versions table
export const reportVersions = pgTable('report_versions', {
  versionId: uuid('version_id').primaryKey().default(sql`gen_random_uuid()`),
  reportId: uuid('report_id').notNull().references(() => reports.reportId, { onDelete: 'cascade' }),
  versionNumber: integer('version_number').notNull(),
  snapshotJson: jsonb('snapshot_json').notNull(),
  pdfUrl: varchar('pdf_url', { length: 1024 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
