'use client';

import { useRouter, useParams } from 'next/navigation';
import { PageShell } from '@/components/layout';
import { UploadZone } from '@/components/photos';
import styles from '../../new/NewReport.module.css'; // Reusing container styles

export default function UploadPage() {
  const router = useRouter();
  const params = useParams();
  const reportId = params.reportId as string;

  return (
    <PageShell>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Upload Survey Photos</h1>
          <p className={styles.subtitle}>Step 2: Drag and drop the drone photos for this survey.</p>
        </div>

        <UploadZone 
          reportId={reportId} 
          onComplete={() => router.push(`/reports/${reportId}/tag`)} 
        />
      </div>
    </PageShell>
  );
}
