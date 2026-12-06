'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { useAuth } from '@/providers/auth-provider';
import { ApiError } from '@/lib/api/client';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading, login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/dashboard');
    }
  }, [authLoading, user, router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'email' && !nextErrors.email) {
          nextErrors.email = issue.message;
        }
        if (key === 'password' && !nextErrors.password) {
          nextErrors.password = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await login(parsed.data);
      router.replace('/dashboard');
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to sign in. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F6F4] px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-[#DCE1E5] bg-[#FFFFFF] p-8">
        <div className="mb-6">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            ReliefGrid Operations
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[#263746]">
            Sign in to your account
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Enter your credentials to access the coordination workspace.
          </p>
        </div>

        {formError ? (
          <div
            role="alert"
            className="mb-4 rounded-md border border-[#B9473E] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#B9473E]"
          >
            {formError}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-[#263746]"
            >
              Email address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? 'login-email-error' : undefined
              }
              className="mt-1.5 block w-full rounded-md border border-[#DCE1E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#263746] placeholder-[#64748B] focus:border-[#263746] focus:outline-none"
              placeholder="coordinator@reliefgrid.org"
            />
            {fieldErrors.email ? (
              <p
                id="login-email-error"
                className="mt-1 text-xs text-[#B9473E]"
              >
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-[#263746]"
            >
              Password
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? 'login-password-error' : undefined
              }
              className="mt-1.5 block w-full rounded-md border border-[#DCE1E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#263746] placeholder-[#64748B] focus:border-[#263746] focus:outline-none"
              placeholder="••••••••"
            />
            {fieldErrors.password ? (
              <p
                id="login-password-error"
                className="mt-1 text-xs text-[#B9473E]"
              >
                {fieldErrors.password}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={submitting || authLoading}
            className="w-full rounded-md bg-[#263746] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#202B35] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          New volunteer?{' '}
          <Link
            href="/register"
            className="font-medium text-[#263746] underline-offset-2 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
