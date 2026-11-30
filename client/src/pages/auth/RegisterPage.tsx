import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPlus } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { getDefaultDashboardRoute, useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError } from '../../services/api';

const registerFormSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name').max(100),
    email: z.string().trim().email('Enter a valid email address'),
    phone: z.string().trim().max(30).optional(),
    gender: z.enum(['prefer_not_to_say', 'female', 'male', 'other']),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[a-z]/, 'Include at least one lowercase letter')
      .regex(/\d/, 'Include at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerFormSchema>;

export function RegisterPage() {
  const { register: registerAccount, isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      gender: 'prefer_not_to_say',
      password: '',
      confirmPassword: '',
    },
  });

  if (isAuthenticated && user) {
    return <Navigate to={getDefaultDashboardRoute(user.role)} replace />;
  }

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const createdUser = await registerAccount({
        name: values.name,
        email: values.email,
        phone: values.phone || '',
        gender: values.gender,
        password: values.password,
      });

      showToast({
        variant: 'success',
        title: 'Patient account created',
        description: `Welcome to Oakhaven Medical, ${createdUser.name}.`,
      });
      navigate(getDefaultDashboardRoute(createdUser.role), { replace: true });
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : 'Unable to create your account right now. Please try again.';
      setServerError(message);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-lg flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-teal-700">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950">
            Patient Registration
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Create an outpatient account to request and track appointments.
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
              label="Full name"
              type="text"
              autoComplete="name"
              placeholder="Clara Henderson"
              required
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="clara.henderson@example.com"
              required
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Phone number"
                type="tel"
                autoComplete="tel"
                placeholder="+1 555 014 2810"
                error={errors.phone?.message}
                {...register('phone')}
              />

              <Select
                label="Gender"
                error={errors.gender?.message}
                options={[
                  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
                  { value: 'female', label: 'Female' },
                  { value: 'male', label: 'Male' },
                  { value: 'other', label: 'Other' },
                ]}
                {...register('gender')}
              />
            </div>

            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              helperText="Must contain uppercase, lowercase, and a number."
              required
              error={errors.password?.message}
              {...register('password')}
            />

            <Input
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter password"
              required
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />

            <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
              Create Patient Account
            </Button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-sky-700 hover:text-sky-900">
              Sign in here
            </Link>
          </div>
        </Card>
      </div>
    </PublicLayout>
  );
}
