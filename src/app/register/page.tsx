'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { useAuth } from '@/providers/auth-provider';
import { ApiError } from '@/lib/api/client';

const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Full name is required')
    .max(120, 'Full name must be 120 characters or fewer'),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be 128 characters or fewer'),
  phone: z
    .string()
    .trim()
    .max(30, 'Phone number must be 30 characters or fewer')
    .optional()
    .or(z.literal('')),
});

type FieldErrors = Partial<
  Record<'fullName' | 'email' | 'password' | 'phone', string>
>;

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading: authLoading, register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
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

    const parsed = registerSchema.safeParse({
      fullName,
      email,
      password,
      phone,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await register({
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        password: parsed.data.password,
        ...(parsed.data.phone ? { phone: parsed.data.phone } : {}),
      });
      router.replace('/dashboard');
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to create account. Please try again.');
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
            Volunteer registration
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Create a volunteer account to join disaster response operations.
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
              htmlFor="register-full-name"
              className="block text-sm font-medium text-[#263746]"
            >
              Full name
            </label>
            <input
              id="register-full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.fullName)}
              aria-describedby={
                fieldErrors.fullName ? 'register-full-name-error' : undefined
              }
              className="mt-1.5 block w-full rounded-md border border-[#DCE1E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#263746] placeholder-[#64748B] focus:border-[#263746] focus:outline-none"
              placeholder="Amina Rahman"
            />
            {fieldErrors.fullName ? (
              <p
                id="register-full-name-error"
                className="mt-1 text-xs text-[#B9473E]"
              >
                {fieldErrors.fullName}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-[#263746]"
            >
              Email address
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? 'register-email-error' : undefined
              }
              className="mt-1.5 block w-full rounded-md border border-[#DCE1E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#263746] placeholder-[#64748B] focus:border-[#263746] focus:outline-none"
              placeholder="volunteer@reliefgrid.org"
            />
            {fieldErrors.email ? (
              <p
                id="register-email-error"
                className="mt-1 text-xs text-[#B9473E]"
              >
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-[#263746]"
            >
              Password
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? 'register-password-error' : undefined
              }
              className="mt-1.5 block w-full rounded-md border border-[#DCE1E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#263746] placeholder-[#64748B] focus:border-[#263746] focus:outline-none"
              placeholder="At least 8 characters"
            />
            {fieldErrors.password ? (
              <p
                id="register-password-error"
                className="mt-1 text-xs text-[#B9473E]"
              >
                {fieldErrors.password}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="register-phone"
              className="block text-sm font-medium text-[#263746]"
            >
              Phone <span className="font-normal text-[#64748B]">(optional)</span>
            </label>
            <input
              id="register-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={
                fieldErrors.phone ? 'register-phone-error' : undefined
              }
              className="mt-1.5 block w-full rounded-md border border-[#DCE1E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#263746] placeholder-[#64748B] focus:border-[#263746] focus:outline-none"
              placeholder="+8801700000000"
            />
            {fieldErrors.phone ? (
              <p
                id="register-phone-error"
                className="mt-1 text-xs text-[#B9473E]"
              >
                {fieldErrors.phone}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={submitting || authLoading}
            className="w-full rounded-md bg-[#263746] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#202B35] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-medium text-[#263746] underline-offset-2 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
