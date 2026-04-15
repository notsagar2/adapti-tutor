'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useStudentStore } from '@/store/useStudentStore';
import { useAuthStore } from '@/store/useAuthStore';

export default function LoginPage() {
  const router = useRouter();
  const { signIn, onboarded } = useStudentStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!email || !password) {
      setErr('Please enter your email and password.');
      return;
    }
    setIsSubmitting(true);
    try {
      // 1. Real backend login → persists JWT via tokenStore
      await useAuthStore.getState().login(email, password);
      const authUser = useAuthStore.getState().user;
      // 2. Mirror into local store so the rest of the UI has name/email
      const displayName =
        authUser?.name ||
        email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      signIn(email, displayName);
      router.push(onboarded ? '/dashboard' : '/onboarding');
    } catch (error: any) {
      setErr(error?.message || 'Invalid credentials');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-surface-container-lowest p-10 rounded-[2rem] shadow-xl border border-outline-variant"
    >
      <div className="text-center mb-8">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-luminous-gradient flex items-center justify-center text-white font-bold text-2xl mb-4">
          A
        </div>
        <h1 className="font-headline text-3xl font-bold text-on-surface">Welcome back</h1>
        <p className="text-on-surface-variant mt-2">Your adaptive mentor has been waiting.</p>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={err ?? undefined}
        />
        <Button type="submit" size="lg" className="mt-2 w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in →'}
        </Button>
      </form>

      <p className="text-center text-sm text-on-surface-variant mt-6">
        New here?{' '}
        <Link href="/signup" className="text-primary font-medium hover:underline">
          Create an account
        </Link>
      </p>
    </motion.div>
  );
}
