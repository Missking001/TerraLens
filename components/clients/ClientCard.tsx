'use client';

import Link from 'next/link';
import { User, Mail, ChevronRight } from 'lucide-react';
import styles from './ClientCard.module.css';
import type { Client } from '@/types';

interface ClientCardProps {
  client: Client;
}

export function ClientCard({ client }: ClientCardProps) {
  return (
    <Link href={`/reports/clients/${client.clientId}`} className={styles.card}>
      <div className={styles.iconContainer}>
        <User size={24} className={styles.icon} />
      </div>
      <div className={styles.info}>
        <h3 className={styles.name}>{client.clientName}</h3>
        {client.contactEmail && (
          <div className={styles.emailContainer}>
            <Mail size={14} />
            <span className={styles.email}>{client.contactEmail}</span>
          </div>
        )}
      </div>
      <ChevronRight size={20} className={styles.arrow} />
    </Link>
  );
}
