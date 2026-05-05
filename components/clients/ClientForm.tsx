'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Input } from '@/components/ui';
import { useToast } from '@/components/ui/ToastProvider';

const CreateClientSchema = z.object({
  clientName: z.string().min(1, 'Client name is required').max(255),
  contactEmail: z.string().email('Invalid email address').optional().or(z.literal('')),
});

type CreateClientInput = z.infer<typeof CreateClientSchema>;

interface ClientFormProps {
  onSuccess?: () => void;
}

async function createClient(data: CreateClientInput) {
  const res = await fetch('/api/clients', {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { 'Content-Type': 'application/json' },
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error?.message || 'Failed to create client');
  return json.data;
}

export function ClientForm({ onSuccess }: ClientFormProps) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateClientInput>({
    resolver: zodResolver(CreateClientSchema),
  });

  const mutation = useMutation({
    mutationFn: createClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      showToast('success', 'Client created successfully');
      reset();
      onSuccess?.();
    },
    onError: (error) => {
      showToast('error', (error as Error).message);
    },
  });

  return (
    <form onSubmit={handleSubmit((data) => mutation.mutate(data))} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <Input
        label="Client Name"
        placeholder="Enter client name"
        {...register('clientName')}
        error={errors.clientName?.message}
        required
      />
      <Input
        label="Contact Email"
        type="email"
        placeholder="Enter contact email (optional)"
        {...register('contactEmail')}
        error={errors.contactEmail?.message}
      />
      <Button type="submit" loading={isSubmitting || mutation.isPending}>
        Create Client
      </Button>
    </form>
  );
}
