'use client';

import { useState, useEffect } from 'react';
import { Badge, Button } from '@/components/ui';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import styles from './GenerationProgress.module.css';

interface GenerationProgressProps {
  reportId: string;
  onComplete: () => void;
}

interface ProgressState {
  current: number;
  total: number;
  status: 'idle' | 'generating' | 'complete' | 'error';
  flags: { photoId: string; question: string }[];
}

export function GenerationProgress({ reportId, onComplete }: GenerationProgressProps) {
  const [progress, setProgress] = useState<ProgressState>({
    current: 0,
    total: 0,
    status: 'idle',
    flags: [],
  });

  useEffect(() => {
    if (progress.status === 'idle') {
      startGeneration();
    }
  }, [progress.status]);

  const startGeneration = () => {
    setProgress(prev => ({ ...prev, status: 'generating' }));
    
    const eventSource = new EventSource(`/api/reports/${reportId}/generate`, { withCredentials: true });

    eventSource.addEventListener('photo_start', (e: Event) => {
      if (e instanceof MessageEvent) {
        const data = JSON.parse(e.data);
        setProgress(prev => ({ ...prev, current: data.index + 1, total: data.total }));
      }
    });

    eventSource.addEventListener('photo_flagged', (e: Event) => {
      if (e instanceof MessageEvent) {
        const data = JSON.parse(e.data);
        setProgress(prev => ({ ...prev, flags: [...prev.flags, data] }));
      }
    });

    eventSource.addEventListener('complete', () => {
      setProgress(prev => ({ ...prev, status: 'complete' }));
      eventSource.close();
      setTimeout(onComplete, 1500);
    });

    eventSource.addEventListener('error', (e: Event) => {
      if (e instanceof MessageEvent) {
        JSON.parse(e.data);
      }
      setProgress(prev => ({ ...prev, status: 'error' }));
      eventSource.close();
    });

    return () => eventSource.close();
  };

  const percent = progress.total > 0 ? (progress.current / progress.total) * 100 : 0;

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          {progress.status === 'generating' && <Loader2 className={styles.spinner} size={24} />}
          {progress.status === 'complete' && <CheckCircle className={styles.successIcon} size={24} />}
          {progress.status === 'error' && <AlertCircle className={styles.errorIcon} size={24} />}
          <h2 className={styles.title}>
            {progress.status === 'generating' && 'Generating Report Content...'}
            {progress.status === 'complete' && 'Generation Complete!'}
            {progress.status === 'error' && 'Generation Failed'}
          </h2>
        </div>

        <div className={styles.progressSection}>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${percent}%` }} />
          </div>
          <div className={styles.stats}>
            <span>Analyzing photo {progress.current} of {progress.total}</span>
            <span>{Math.round(percent)}%</span>
          </div>
        </div>

        {progress.flags.length > 0 && (
          <div className={styles.flagsSection}>
            <h3 className={styles.flagsTitle}>Clarifications Needed ({progress.flags.length})</h3>
            <div className={styles.flagsList}>
              {progress.flags.map((flag, i) => (
                <div key={i} className={styles.flagItem}>
                  <AlertCircle size={14} className={styles.flagIcon} />
                  <p>{flag.question}</p>
                </div>
              ))}
            </div>
            <p className={styles.flagNote}>You can edit these findings in the preview stage.</p>
          </div>
        )}

        {progress.status === 'error' && (
          <Button onClick={() => window.location.reload()} className={styles.retryBtn}>
            Retry Generation
          </Button>
        )}
      </div>
    </div>
  );
}
