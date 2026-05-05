'use client';

import { useQuery } from '@tanstack/react-query';
import { ClientCard } from './ClientCard';
import { Skeleton } from '@/components/ui';
import styles from './ClientList.module.css';
import type { Client } from '@/types';

async function fetchClients() {
  const res = await fetch('/api/clients');
  const json = await res.json();
  if (!json.success) throw new Error(json.error?.message || 'Failed to fetch clients');
  return json.data as Client[];
}

export function ClientList() {
  const { data: clients, isLoading, error } = useQuery({
    queryKey: ['clients'],
    queryFn: fetchClients,
  });

  if (isLoading) {
    return (
      <div className={styles.grid}>
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} height={82} className={styles.skeleton} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.error}>
        <p>Error loading clients: {(error as Error).message}</p>
      </div>
    );
  }

  if (!clients || clients.length === 0) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>📂</div>
        <h3>No clients yet</h3>
        <p>Create your first client to start generating reports.</p>
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      {clients.map((client) => (
        <ClientCard key={client.clientId} client={client} />
      ))}
    </div>
  );
}
