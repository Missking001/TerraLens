import styles from './Logo.module.css';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export function Logo({ size = 'md', showText = true, className = '' }: LogoProps) {
  const iconSize = size === 'sm' ? 'clamp(24px, 4vw, 32px)' : size === 'lg' ? 'clamp(32px, 5vw, 48px)' : 'clamp(28px, 3.5vw, 36px)';

  return (
    <div className={`${styles.container} ${styles[size]} ${className}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="TerraLens logo"
      >
        <circle cx="16" cy="16" r="14" stroke="var(--color-primary)" strokeWidth="2.5" fill="none" />
        <circle cx="16" cy="16" r="5" fill="var(--color-primary)" />
        <line x1="16" y1="0" x2="16" y2="8" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" />
        <line x1="16" y1="24" x2="16" y2="32" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" />
        <line x1="0" y1="16" x2="8" y2="16" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" />
        <line x1="24" y1="16" x2="32" y2="16" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" />
        <line x1="4.7" y1="4.7" x2="10.3" y2="10.3" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="21.7" y1="21.7" x2="27.3" y2="27.3" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="27.3" y1="4.7" x2="21.7" y2="10.3" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="10.3" y1="21.7" x2="4.7" y2="27.3" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      {showText && <span className={styles.text}>TerraLens</span>}
    </div>
  );
}
