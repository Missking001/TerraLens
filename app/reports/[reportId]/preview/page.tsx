import { db } from '@/lib/db/client';
import { reports, photos, clients } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { PageShell } from '@/components/layout';
import { Button } from '@/components/ui';
import { FileText, Download, Share2 } from 'lucide-react';
import styles from './Preview.module.css';
import { auth } from '@/lib/auth/config';
import { redirect } from 'next/navigation';

export default async function ReportPreviewPage({ params }: { params: { reportId: string } }) {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const { reportId } = params;

  const [report] = await db
    .select({
      reportId: reports.reportId,
      title: reports.title,
      template: reports.template,
      surveyDate: reports.surveyDate,
      summary: reports.summary,
      closingRemarks: reports.closingRemarks,
      status: reports.status,
      clientName: clients.clientName,
    })
    .from(reports)
    .innerJoin(clients, eq(reports.clientId, clients.clientId))
    .where(and(eq(reports.reportId, reportId), eq(reports.userId, session.user.id)))
    .limit(1);

  if (!report) redirect('/');

  const allPhotos = await db
    .select()
    .from(photos)
    .where(eq(photos.reportId, reportId))
    .orderBy(photos.sortOrder);

  return (
    <PageShell reportTitle={report.title}>
      <div className={styles.container}>
        <div className={styles.topActions}>
          <div className={styles.status}>
            <span className={styles.statusLabel}>Status:</span>
            <span className={`${styles.statusBadge} ${styles[report.status]}`}>
              {report.status.toUpperCase()}
            </span>
          </div>
          <div className={styles.buttons}>
            <Button variant="secondary" size="sm">
              <Share2 size={16} />
              Share Link
            </Button>
            <Button size="sm">
              <Download size={16} />
              Export PDF
            </Button>
          </div>
        </div>

        <div className={styles.paper}>
          <header className={styles.reportHeader}>
            <div className={styles.headerTop}>
              <h1 className={styles.reportTitle}>{report.title}</h1>
              <span className={styles.templateTag}>{report.template}</span>
            </div>
            <div className={styles.meta}>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Client:</span>
                <span className={styles.metaValue}>{report.clientName}</span>
              </div>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Survey Date:</span>
                <span className={styles.metaValue}>{report.surveyDate}</span>
              </div>
            </div>
          </header>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Executive Summary</h2>
            <div className={styles.editableContent} contentEditable>
              {report.summary || 'Summary not yet generated.'}
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Detailed Observations</h2>
            <div className={styles.photoGrid}>
              {allPhotos.map((photo) => (
                <div key={photo.photoId} className={styles.photoItem}>
                  <div className={styles.photoMedia}>
                    {/* Placeholder for image */}
                    <div className={styles.imagePlaceholder}>
                       <FileText size={48} color="var(--color-border)" />
                    </div>
                  </div>
                  <div className={styles.photoContent}>
                    <div className={styles.photoHeader}>
                       <span className={styles.photoCategory}>{photo.category?.replace('_', ' ')}</span>
                       <span className={styles.photoName}>{photo.fileName}</span>
                    </div>
                    <div className={styles.photoDetail}>
                      <label>Observation</label>
                      <div contentEditable className={styles.editableField}>{photo.finding}</div>
                    </div>
                    <div className={styles.photoDetail}>
                      <label>Recommendation</label>
                      <div contentEditable className={styles.editableField}>{photo.recommendation}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Closing Remarks</h2>
            <div className={styles.editableContent} contentEditable>
              {report.closingRemarks || 'Closing remarks not yet generated.'}
            </div>
          </section>

          <footer className={styles.reportFooter}>
             <p className={styles.disclaimer}>
               This report was generated with AI assistance via TerraLens. 
               Content does not constitute legal, regulatory, or insurance certification.
             </p>
          </footer>
        </div>
      </div>
    </PageShell>
  );
}
