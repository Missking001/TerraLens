'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { LogOut, User as UserIcon } from 'lucide-react';
import styles from './TopNav.module.css';
import { Button, Logo } from '@/components/ui';

interface TopNavProps {
  reportTitle?: string;
}

export function TopNav({ reportTitle }: TopNavProps) {
  const { data: session } = useSession();

  return (
    <header className={styles.topnav}>
      <div className={styles.left}>
        <Logo size="sm" />
        <nav className={styles.nav}>
          <Link href="/" className={styles.navLink}>Home</Link>
          <Link href="/features" className={styles.navLink}>Features</Link>
          <Link href="/work" className={styles.navLink}>Work</Link>
        </nav>
        {reportTitle && (
          <>
            <div className={styles.divider} />
            <h1 className={styles.reportTitle}>{reportTitle}</h1>
          </>
        )}
      </div>
      <div className={styles.right}>
        {session?.user ? (
          <div className={styles.userProfile}>
            <div className={styles.userInfo}>
              <span className={styles.userName}>{session.user.name}</span>
              <span className={styles.userEmail}>{session.user.email}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut()}
              aria-label="Logout"
              className={styles.logoutButton}
            >
              <LogOut size={18} />
            </Button>
          </div>
        ) : (
          <UserIcon className={styles.guestIcon} />
        )}
      </div>
    </header>
  );
}
