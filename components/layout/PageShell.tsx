'use client';

import { TopNav } from './TopNav';
import { Sidebar } from './Sidebar';
import styles from './PageShell.module.css';

interface PageShellProps {
  children: React.ReactNode;
  reportTitle?: string;
}

export function PageShell({ children, reportTitle }: PageShellProps) {
  return (
    <div className={styles.wrapper}>
      <TopNav reportTitle={reportTitle} />
      <div className={styles.layout}>
        <Sidebar />
        <main className={styles.main}>
          <div className={styles.content}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
