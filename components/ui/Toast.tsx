'use client';

import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import styles from './Toast.module.css';
import { useEffect } from 'react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
  type: ToastType;
  message: string;
  onDismiss: () => void;
  duration?: number;
}

export function Toast({ type, message, onDismiss, duration = 5000 }: ToastProps) {
  useEffect(() => {
    if (type !== 'error') {
      const timer = setTimeout(onDismiss, duration);
      return () => clearTimeout(timer);
    }
  }, [type, onDismiss, duration]);

  const Icon = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertCircle,
    info: Info,
  }[type];

  return (
    <div className={`${styles.toast} ${styles[type]}`} role="alert">
      <div className={styles.iconContainer}>
        <Icon size={20} />
      </div>
      <div className={styles.message}>{message}</div>
      <button className={styles.dismissButton} onClick={onDismiss} aria-label="Dismiss toast">
        <X size={16} />
      </button>
    </div>
  );
}
