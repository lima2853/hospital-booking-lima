import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ShieldCheck } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { getDefaultDashboardRoute, useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError } from '../../services/api';

const loginFormSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

export function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  if (isAuthenticated && user) {
    return <Navigate to={getDefaultDashboardRoute(user.role)} replace />;
  }

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const signedInUser = await login(values);
      showToast({
        variant: 'success',
        title: `Welcome back, ${signedInUser.name}`,
        description: 'You are now signed in to Oakhaven Medical.',
      });
      const redirectTo =
        (location.state as { from?: string } | null)?.from ||
        getDefaultDashboardRoute(signedInUser.role);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : 'Unable to sign in right now. Please try again.';
      setServerError(message);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-sky-700">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950">
            Sign in to Oakhaven Medical
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Access your patient, physician, or clinic management portal.
          </p>
        </div>

        <Card>
          {serverError ? (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
            >
              {serverError}
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              required
              error={errors.email?.message}
              {...register('email')}
            />

            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-800">
                  Password <span className="text-red-600">*</span>
                </span>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-sky-700 hover:text-sky-900 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                aria-label="Password"
                aria-invalid={Boolean(errors.password)}
                className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                  errors.password
                    ? 'border-red-400 focus:border-red-600 focus:ring-red-200'
                    : 'border-slate-300 focus:border-sky-700 focus:ring-sky-100'
                }`}
                {...register('password')}
              />
              {errors.password ? (
                <p className="mt-1.5 text-xs font-medium text-red-700">{errors.password.message}</p>
              ) : null}
            </div>

            <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
              Sign In
            </Button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
            New patient at Oakhaven?{' '}
            <Link to="/register" className="font-semibold text-sky-700 hover:text-sky-900">
              Create an account
            </Link>
          </div>
        </Card>
      </div>
    </PublicLayout>
  );
}
