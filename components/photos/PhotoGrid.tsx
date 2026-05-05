'use client';

import { PhotoCard } from './PhotoCard';
import styles from './PhotoGrid.module.css';
import type { Photo } from '@/types';

interface PhotoGridProps {
  photos: Photo[];
  onTagPhoto?: (photo: Photo) => void;
  onRemovePhoto?: (photoId: string) => void;
}

export function PhotoGrid({ photos, onTagPhoto, onRemovePhoto }: PhotoGridProps) {
  if (photos.length === 0) return null;

  return (
    <div className={styles.grid}>
      {photos.map((photo) => (
        <PhotoCard
          key={photo.photoId}
          photo={photo}
          onTag={() => onTagPhoto?.(photo)}
          onRemove={() => onRemovePhoto?.(photo.photoId)}
        />
      ))}
    </div>
  );
}
