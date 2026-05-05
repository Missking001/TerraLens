'use client';

import { Image as ImageIcon, Tag, Trash2, AlertCircle } from 'lucide-react';
import styles from './PhotoCard.module.css';
import { Badge, Button } from '@/components/ui';
import type { Photo } from '@/types';

interface PhotoCardProps {
  photo: Photo;
  onTag?: () => void;
  onRemove?: () => void;
}

export function PhotoCard({ photo, onTag, onRemove }: PhotoCardProps) {
  return (
    <div className={`${styles.card} ${styles[photo.status]}`}>
      <div className={styles.imageContainer}>
        {/* In a real app, we would use the presigned URL here */}
        <div className={styles.placeholder}>
          <ImageIcon size={32} />
        </div>
        {photo.status === 'flagged' && (
          <div className={styles.flagOverlay}>
            <AlertCircle size={24} />
          </div>
        )}
      </div>
      <div className={styles.content}>
        <div className={styles.header}>
          <span className={styles.fileName}>{photo.fileName}</span>
          <Badge variant={photo.status === 'generated' ? 'success' : photo.status === 'flagged' ? 'warning' : 'info'}>
            {photo.status.toUpperCase()}
          </Badge>
        </div>
        {photo.category && (
          <div className={styles.categoryRow}>
            <Tag size={12} />
            <span className={styles.category}>{photo.category.replace('_', ' ')}</span>
          </div>
        )}
        <div className={styles.actions}>
          <Button variant="ghost" size="sm" onClick={onTag} className={styles.tagBtn}>
            {photo.category ? 'Edit Tag' : 'Tag Photo'}
          </Button>
          <Button variant="ghost" size="sm" onClick={onRemove} className={styles.removeBtn}>
            <Trash2 size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}
