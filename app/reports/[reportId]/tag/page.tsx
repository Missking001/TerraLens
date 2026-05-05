'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageShell } from '@/components/layout';
import { PhotoGrid, TaggingForm } from '@/components/photos';
import { Button, Modal, Skeleton } from '@/components/ui';
import { useToast } from '@/components/ui/ToastProvider';
import styles from '../../new/NewReport.module.css';
import taggingStyles from './Tagging.module.css';
import type { Photo } from '@/types';

export default function TaggingPage() {
  const router = useRouter();
  const params = useParams();
  const reportId = params.reportId as string;
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  const { data: photos, isLoading } = useQuery({
    queryKey: ['reports', reportId, 'photos'],
    queryFn: async () => {
      const res = await fetch(`/api/reports/${reportId}/photos`); // I need to implement this endpoint
      const json = await res.json();
      return json.data as Photo[];
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (photoId: string) => {
      const res = await fetch(`/api/photos/${photoId}`, { method: 'DELETE' }); // I need to implement this
      if (!res.ok) throw new Error('Failed to remove photo');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports', reportId, 'photos'] });
      showToast('success', 'Photo removed');
    }
  });

  const allTagged = photos && photos.length > 0 && photos.every(p => p.category);

  return (
    <PageShell>
      <div className={taggingStyles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Tag Observations</h1>
          <p className={styles.subtitle}>Step 3: Categorize photos and add field notes for the AI.</p>
        </div>

        {isLoading ? (
          <div className={taggingStyles.skeletonGrid}>
            {[...Array(4)].map((_, i) => <Skeleton key={i} height={200} />)}
          </div>
        ) : (
          <PhotoGrid 
            photos={photos || []} 
            onTagPhoto={setSelectedPhoto}
            onRemovePhoto={(id) => removeMutation.mutate(id)}
          />
        )}

        <div className={taggingStyles.actions}>
          <Button 
            disabled={!allTagged} 
            onClick={() => router.push(`/reports/${reportId}/generate`)}
          >
            Generate AI Content
          </Button>
        </div>

        <Modal
          isOpen={!!selectedPhoto}
          onClose={() => setSelectedPhoto(null)}
          title="Tag Observation"
        >
          {selectedPhoto && (
            <TaggingForm 
              photo={selectedPhoto} 
              onSuccess={() => setSelectedPhoto(null)} 
            />
          )}
        </Modal>
      </div>
    </PageShell>
  );
}
