'use client';

import { useState } from 'react';
import { PageShell } from '@/components/layout';
import { ClientList, ClientForm } from '@/components/clients';
import { Button, Modal } from '@/components/ui';
import { Plus } from 'lucide-react';
import styles from './Clients.module.css';

export default function ClientsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <PageShell>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Clients</h1>
          <p className={styles.subtitle}>Manage your survey clients and their report history.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className={styles.createButton}>
          <Plus size={18} />
          New Client
        </Button>
      </div>

      <ClientList />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Client"
      >
        <ClientForm onSuccess={() => setIsModalOpen(false)} />
      </Modal>
    </PageShell>
  );
}
