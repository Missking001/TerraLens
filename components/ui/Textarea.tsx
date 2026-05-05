import styles from './Input.module.css'; // Reusing some shared styles if possible, but let's make it distinct if needed
import textareaStyles from './Textarea.module.css';
import { forwardRef } from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  showCount?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, showCount, maxLength, className = '', ...props }, ref) => {
    const currentLength = typeof props.value === 'string' ? props.value.length : 0;

    return (
      <div className={`${styles.container} ${className}`}>
        <div className={textareaStyles.header}>
          {label && <label className={styles.label}>{label}</label>}
          {showCount && maxLength && (
            <span className={textareaStyles.count}>
              {currentLength}/{maxLength}
            </span>
          )}
        </div>
        <textarea
          ref={ref}
          className={`${textareaStyles.textarea} ${error ? styles.errorInput : ''}`}
          maxLength={maxLength}
          {...props}
        />
        {error && <span className={styles.errorText} role="alert">{error}</span>}
        {helperText && !error && <span className={styles.helperText}>{helperText}</span>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
