'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Textarea } from '@/components/ui';
import { useToast } from '@/components/ui/ToastProvider';
import styles from './TaggingForm.module.css';
import type { Photo, CategoryTag } from '@/types';

const TagPhotoSchema = z.object({
  category: z.enum(['crop_health', 'boundary_marker', 'erosion', 'infrastructure_damage'], {
    errorMap: () => ({ message: 'Please select a category' }),
  }),
  fieldNote: z.string().max(300, 'Note is too long').optional().or(z.literal('')),
});

type TagPhotoInput = z.infer<typeof TagPhotoSchema>;

interface TaggingFormProps {
  photo: Photo;
  onSuccess?: () => void;
}

const CATEGORIES: { id: CategoryTag; label: string; desc: string }[] = [
  { id: 'crop_health', label: 'Crop Health', desc: 'Pests, disease, nutrient deficiency, or growth issues.' },
  { id: 'boundary_marker', label: 'Boundary Marker', desc: 'Fences, gates, property lines, or access points.' },
  { id: 'erosion', label: 'Erosion', desc: 'Soil runoff, gullies, or water management issues.' },
  { id: 'infrastructure_damage', label: 'Infrastructure', desc: 'Roads, buildings, solar panels, or equipment damage.' },
];

export function TaggingForm({ photo, onSuccess }: TaggingFormProps) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<TagPhotoInput>({
    resolver: zodResolver(TagPhotoSchema),
    defaultValues: {
      category: photo.category,
      fieldNote: photo.fieldNote || '',
    },
  });

  const selectedCategory = watch('category');

  const mutation = useMutation({
    mutationFn: async (data: TagPhotoInput) => {
      const res = await fetch(`/api/photos/${photo.photoId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' },
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || 'Failed to tag photo');
      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports', photo.reportId, 'photos'] });
      showToast('success', 'Photo tagged successfully');
      onSuccess?.();
    },
    onError: (error) => {
      showToast('error', (error as Error).message);
    },
  });

  return (
    <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className={styles.form}>
      <div className={styles.categorySection}>
        <label className={styles.label}>Select Category</label>
        <div className={styles.categoryGrid}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`${styles.categoryCard} ${selectedCategory === cat.id ? styles.active : ''}`}
              onClick={() => setValue('category', cat.id)}
            >
              <span className={styles.categoryLabel}>{cat.label}</span>
              <span className={styles.categoryDesc}>{cat.desc}</span>
            </button>
          ))}
        </div>
        {errors.category && <span className={styles.errorText}>{errors.category.message}</span>}
      </div>

      <Textarea
        label="Field Note"
        placeholder="Add specific details about what you observed..."
        {...register('fieldNote')}
        error={errors.fieldNote?.message}
        maxLength={300}
        showCount
      />

      <div className={styles.actions}>
        <Button type="submit" loading={isSubmitting || mutation.isPending}>
          Save Tag
        </Button>
      </div>
    </form>
  );
}
