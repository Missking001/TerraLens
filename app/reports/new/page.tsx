'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation } from '@tanstack/react-query';
import { PageShell } from '@/components/layout';
import { Button, Input, Modal } from '@/components/ui';
import { ClientForm } from '@/components/clients';
import { useToast } from '@/components/ui/ToastProvider';
import styles from './NewReport.module.css';
import type { Client } from '@/types';

const CreateReportSchema = z.object({
  clientId: z.string().uuid('Please select a client'),
  title: z.string().min(1, 'Report title is required').max(255),
  template: z.enum(['agriculture', 'construction', 'environmental'], {
    errorMap: () => ({ message: 'Please select a template' }),
  }),
  surveyDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
});

type CreateReportInput = z.infer<typeof CreateReportSchema>;

export default function NewReportPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);

  const { data: clients, isLoading: isLoadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: async () => {
      const res = await fetch('/api/clients');
      const json = await res.json();
      return json.data as Client[];
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateReportInput>({
    resolver: zodResolver(CreateReportSchema),
    defaultValues: {
      surveyDate: new Date().toISOString().split('T')[0],
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: CreateReportInput) => {
      const res = await fetch('/api/reports', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' },
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || 'Failed to create report');
      return json.data;
    },
    onSuccess: (data) => {
      showToast('success', 'Report created successfully');
      router.push(`/reports/${data.reportId}/upload`);
    },
    onError: (error) => {
      showToast('error', (error as Error).message);
    },
  });

  return (
    <PageShell>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>New Survey Report</h1>
          <p className={styles.subtitle}>Step 1: Define report details and template.</p>
        </div>

        <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className={styles.form}>
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.label}>Select Client</label>
              <button
                type="button"
                className={styles.addClientBtn}
                onClick={() => setIsClientModalOpen(true)}
              >
                + New Client
              </button>
            </div>
            <select
              {...register('clientId')}
              className={`${styles.select} ${errors.clientId ? styles.errorInput : ''}`}
              disabled={isLoadingClients}
            >
              <option value="">-- Choose a client --</option>
              {clients?.map((client) => (
                <option key={client.clientId} value={client.clientId}>
                  {client.clientName}
                </option>
              ))}
            </select>
            {errors.clientId && <span className={styles.errorText}>{errors.clientId.message}</span>}
          </div>

          <Input
            label="Report Title"
            placeholder="e.g., Q2 Crop Health Assessment - North Farm"
            {...register('title')}
            error={errors.title?.message}
          />

          <Input
            label="Survey Date"
            type="date"
            {...register('surveyDate')}
            error={errors.surveyDate?.message}
          />

          <div className={styles.fieldGroup}>
            <label className={styles.label}>Industry Template</label>
            <div className={styles.templateGrid}>
              {[
                { id: 'agriculture', name: 'Agriculture', desc: 'Crop health, soil erosion, boundary markers.' },
                { id: 'construction', name: 'Construction', desc: 'Site progress, structural damage, safety hazards.' },
                { id: 'environmental', name: 'Environmental', desc: 'Coastal erosion, flood risk, habitat changes.' },
              ].map((t) => (
                <label key={t.id} className={styles.templateCard}>
                  <input
                    type="radio"
                    value={t.id}
                    {...register('template')}
                    className={styles.radio}
                  />
                  <div className={styles.templateContent}>
                    <span className={styles.templateName}>{t.name}</span>
                    <span className={styles.templateDesc}>{t.desc}</span>
                  </div>
                </label>
              ))}
            </div>
            {errors.template && <span className={styles.errorText}>{errors.template.message}</span>}
          </div>

          <div className={styles.actions}>
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting || mutation.isPending}>
              Continue to Upload
            </Button>
          </div>
        </form>
      </div>

      <Modal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        title="Add New Client"
      >
        <ClientForm onSuccess={() => setIsClientModalOpen(false)} />
      </Modal>
    </PageShell>
  );
}
