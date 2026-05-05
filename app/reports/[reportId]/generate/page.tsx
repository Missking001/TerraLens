'use client';

import { useRouter, useParams } from 'next/navigation';
import { PageShell } from '@/components/layout';
import { GenerationProgress } from '@/components/report/GenerationProgress';
import styles from '../../new/NewReport.module.css';

export default function GeneratePage() {
  const router = useRouter();
  const params = useParams();
  const reportId = params.reportId as string;

  return (
    <PageShell>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>AI Generation</h1>
          <p className={styles.subtitle}>Step 4: Claude is analyzing your observations and field notes.</p>
        </div>

        <GenerationProgress 
          reportId={reportId} 
          onComplete={() => router.push(`/reports/${reportId}/preview`)} 
        />
      </div>
    </PageShell>
  );
}
