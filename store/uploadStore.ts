import { create } from 'zustand';
import type { Photo } from '@/types';

interface UploadState {
  photos: Photo[];
  addPhoto: (photo: Photo) => void;
  updatePhoto: (photoId: string, updates: Partial<Photo>) => void;
  removePhoto: (photoId: string) => void;
  clearAll: () => void;
}

export const useUploadStore = create<UploadState>((set) => ({
  photos: [],
  addPhoto: (photo) => set((state) => ({ photos: [...state.photos, photo] })),
  updatePhoto: (photoId, updates) =>
    set((state) => ({
      photos: state.photos.map((p) => (p.photoId === photoId ? { ...p, ...updates } : p)),
    })),
  removePhoto: (photoId) =>
    set((state) => ({ photos: state.photos.filter((p) => p.photoId !== photoId) })),
  clearAll: () => set({ photos: [] }),
}));
