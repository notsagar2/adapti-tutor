'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useStudentStore } from '@/store/useStudentStore';
import { useAuthStore } from '@/store/useAuthStore';

export default function SignupPage() {
  const router = useRouter();
  const { signIn } = useStudentStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!name || !email || !password) {
      setErr('All fields are required.');
      return;
    }
    setIsSubmitting(true);
    try {
      // 1. Real backend registration → persists JWT via tokenStore
      await useAuthStore.getState().register(email, password, name);
      // 2. Mirror into local store so the rest of the UI has name/email
      signIn(email, name);
      router.push('/onboarding');
    } catch (error: any) {
      setErr(error?.message || 'Registration failed');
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
        <h1 className="font-headline text-3xl font-bold text-on-surface">Create your profile</h1>
        <p className="text-on-surface-variant mt-2">
          In 60 seconds, Adapti will know exactly how to teach <em>you</em>.
        </p>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <Input label="Your name" placeholder="Sagar" value={name} onChange={(e) => setName(e.target.value)} />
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
          placeholder="Choose a strong one"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={err ?? undefined}
        />
        <Button type="submit" size="lg" className="mt-2 w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Creating your account…' : 'Get started →'}
        </Button>
      </form>

      <p className="text-center text-sm text-on-surface-variant mt-6">
        Already have an account?{' '}
        <Link href="/login" className="text-primary font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </motion.div>
  );
}
