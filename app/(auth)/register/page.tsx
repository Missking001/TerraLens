'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { Button, Input, Logo } from '@/components/ui';
import { useToast } from '@/components/ui/ToastProvider';
import styles from '../login/Auth.module.css';
import pwStyles from './PasswordStrength.module.css';

const PasswordSchema = z
  .string()
  .min(1)
  .refine((v) => /[A-Z]/.test(v), 'Must contain an uppercase letter')
  .refine((v) => /[a-z]/.test(v), 'Must contain a lowercase letter')
  .refine((v) => /[^A-Za-z0-9]/.test(v), 'Must contain a special character')
  .refine((v) => v.length >= 8, 'Must be at least 8 characters');

const RegisterSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  password: PasswordSchema,
  organisation: z.string().optional(),
});

type RegisterInput = z.infer<typeof RegisterSchema>;

const requirements = [
  { key: 'uppercase', label: 'Uppercase letter', test: (v: string) => /[A-Z]/.test(v) },
  { key: 'lowercase', label: 'Lowercase letter', test: (v: string) => /[a-z]/.test(v) },
  { key: 'special', label: 'Special character', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
  { key: 'min8', label: '8 characters', test: (v: string) => v.length >= 8 },
];

export default function RegisterPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(RegisterSchema),
  });

  const password = watch('password', '');

  const metCount = requirements.filter((r) => r.test(password)).length;
  const nextRequirement = metCount < requirements.length ? requirements[metCount] : null;

  const onSubmit = async (data: RegisterInput) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' },
      });

      const json = await res.json();

      if (json.success) {
        showToast('success', 'Account created! Please sign in.');
        router.push('/login');
      } else {
        showToast('error', json.error || 'Registration failed');
      }
    } catch (error) {
      showToast('error', 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <Logo size="lg" className={styles.logo} />
          <h2 className={styles.title}>Create account</h2>
          <p className={styles.subtitle}>Start generating professional survey reports.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
          <Input
            label="Full Name"
            placeholder="John Doe"
            {...register('fullName')}
            error={errors.fullName?.message}
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="name@company.com"
            {...register('email')}
            error={errors.email?.message}
          />
          <Input
            label="Organisation (Optional)"
            placeholder="ACME Corp"
            {...register('organisation')}
            error={errors.organisation?.message}
          />
          <div className={pwStyles.wrapper}>
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              {...register('password')}
              error={errors.password?.message}
            />
            {password.length > 0 && nextRequirement && (
              <p className={pwStyles.hint}>
                {nextRequirement.label}
              </p>
            )}
          </div>
          <Button type="submit" loading={isLoading} className={styles.submitBtn}>
            Register
          </Button>
        </form>

        <div className={styles.footer}>
          Already have an account?{' '}
          <Link href="/login" className={styles.link}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
