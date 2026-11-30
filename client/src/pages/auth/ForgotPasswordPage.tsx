import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { KeyRound } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import {
  requestPasswordResetEmail,
  resetAccountPassword,
} from '../../services/auth.service';
import { ApiClientError } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const requestSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

const resetSchema = z.object({
  token: z.string().min(16, 'Enter the reset token'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[a-z]/, 'Include at least one lowercase letter')
    .regex(/\d/, 'Include at least one number'),
});

export function ForgotPasswordPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [devTokenHint, setDevTokenHint] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const requestForm = useForm<z.infer<typeof requestSchema>>({
    resolver: zodResolver(requestSchema),
  });

  const resetForm = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
  });

  const handleRequestSubmit = async (values: z.infer<typeof requestSchema>) => {
    setServerError(null);
    try {
      const result = await requestPasswordResetEmail(values.email);
      if (result.devResetToken) {
        setDevTokenHint(result.devResetToken);
        resetForm.setValue('token', result.devResetToken);
      }
      setStep('reset');
      showToast({
        variant: 'info',
        title: 'Reset request processed',
        description: 'Check your email or use the development reset token if displayed.',
      });
    } catch (error) {
      setServerError(
        error instanceof ApiClientError ? error.message : 'Unable to process reset request.'
      );
    }
  };

  const handleResetSubmit = async (values: z.infer<typeof resetSchema>) => {
    setServerError(null);
    try {
      await resetAccountPassword(values);
      showToast({
        variant: 'success',
        title: 'Password updated',
        description: 'You can now sign in with your new password.',
      });
      navigate('/login');
    } catch (error) {
      setServerError(
        error instanceof ApiClientError ? error.message : 'Unable to reset password.'
      );
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-sky-700">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950">
            {step === 'request' ? 'Reset your password' : 'Set a new password'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {step === 'request'
              ? 'Enter the email address linked to your clinic account.'
              : 'Enter your reset token and choose a new password.'}
          </p>
        </div>

        <Card>
          {serverError ? (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
            >
              {serverError}
            </div>
          ) : null}

          {devTokenHint ? (
            <div className="mb-4 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs text-sky-900">
              <p className="font-semibold">Development Reset Token</p>
              <p className="mt-1 font-mono break-all">{devTokenHint}</p>
            </div>
          ) : null}

          {step === 'request' ? (
            <form
              onSubmit={requestForm.handleSubmit(handleRequestSubmit)}
              noValidate
              className="space-y-4"
            >
              <Input
                label="Email address"
                type="email"
                placeholder="name@example.com"
                required
                error={requestForm.formState.errors.email?.message}
                {...requestForm.register('email')}
              />
              <Button
                type="submit"
                className="w-full"
                isLoading={requestForm.formState.isSubmitting}
              >
                Request Reset Token
              </Button>
            </form>
          ) : (
            <form
              onSubmit={resetForm.handleSubmit(handleResetSubmit)}
              noValidate
              className="space-y-4"
            >
              <Input
                label="Reset token"
                type="text"
                required
                error={resetForm.formState.errors.token?.message}
                {...resetForm.register('token')}
              />
              <Input
                label="New password"
                type="password"
                helperText="Minimum 8 chars with uppercase, lowercase, and number."
                required
                error={resetForm.formState.errors.password?.message}
                {...resetForm.register('password')}
              />
              <Button
                type="submit"
                className="w-full"
                isLoading={resetForm.formState.isSubmitting}
              >
                Update Password
              </Button>
            </form>
          )}

          <div className="mt-6 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
            <Link to="/login" className="font-semibold text-sky-700 hover:text-sky-900">
              Back to Sign In
            </Link>
          </div>
        </Card>
      </div>
    </PublicLayout>
  );
}
