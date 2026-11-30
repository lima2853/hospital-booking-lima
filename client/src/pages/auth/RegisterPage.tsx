import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPlus } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { RoleToggle } from '../../components/auth/RoleToggle';
import { getDefaultDashboardRoute, useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError } from '../../services/api';
import { fetchAuthConfig } from '../../services/auth.service';
import type { AuthConfig, UserRole } from '../../types/index';

const registerFormSchema = z
  .object({
    role: z.enum(['patient', 'doctor', 'manager']),
    name: z.string().trim().min(2, 'Enter your full name').max(100),
    email: z.string().trim().email('Enter a valid email address'),
    phone: z.string().trim().max(30).optional(),
    gender: z.enum(['prefer_not_to_say', 'female', 'male', 'other']),
    specialty: z.string().trim().max(100).optional(),
    qualifications: z.string().trim().max(200).optional(),
    yearsOfExperience: z.string().optional(),
    staffCode: z.string().trim().max(100).optional(),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[a-z]/, 'Include at least one lowercase letter')
      .regex(/\d/, 'Include at least one number'),
    confirmPassword: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmPassword'],
        message: 'Passwords do not match',
      });
    }
    if (data.role === 'doctor') {
      if (!data.specialty || data.specialty.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['specialty'],
          message: 'Enter a clinical specialty (e.g. Cardiology)',
        });
      }
      if (!data.qualifications || data.qualifications.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['qualifications'],
          message: 'Enter medical qualifications (e.g. MD, FACC)',
        });
      }
    }
  });

type RegisterFormValues = z.infer<typeof registerFormSchema>;

const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  patient: 'Create an outpatient account to browse specialists, book slots, and track visits.',
  doctor: 'Create a physician account with clinical specialty details to manage appointments.',
  manager: 'Create a clinic administrator account to oversee doctors, schedules, and reports.',
};

function parseInitialRole(param: string | null): UserRole {
  if (param === 'doctor' || param === 'manager' || param === 'patient') {
    return param;
  }
  return 'patient';
}

export function RegisterPage() {
  const { register: registerPatient, registerStaff, isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedRole, setSelectedRole] = useState<UserRole>(() =>
    parseInitialRole(searchParams.get('role'))
  );
  const [authConfig, setAuthConfig] = useState<AuthConfig>({
    staffCodeRequired: false,
    staffSelfRegistrationEnabled: true,
  });
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    fetchAuthConfig()
      .then((cfg) => setAuthConfig(cfg))
      .catch(() => {
        // Keep safe defaults if config request fails
      });
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      role: selectedRole,
      name: '',
      email: '',
      phone: '',
      gender: 'prefer_not_to_say',
      specialty: '',
      qualifications: '',
      yearsOfExperience: '5',
      staffCode: '',
      password: '',
      confirmPassword: '',
    },
  });

  if (isAuthenticated && user) {
    return <Navigate to={getDefaultDashboardRoute(user.role)} replace />;
  }

  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    setValue('role', role);
    setServerError(null);
    clearErrors();
  };

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      let createdUser;
      if (values.role === 'patient') {
        createdUser = await registerPatient({
          name: values.name,
          email: values.email,
          phone: values.phone || '',
          gender: values.gender,
          password: values.password,
        });
      } else {
        createdUser = await registerStaff({
          name: values.name,
          email: values.email,
          password: values.password,
          role: values.role,
          specialty: values.role === 'doctor' ? values.specialty : undefined,
          qualifications: values.role === 'doctor' ? values.qualifications : undefined,
          yearsOfExperience:
            values.role === 'doctor' ? Number(values.yearsOfExperience) || 5 : undefined,
          staffCode: values.staffCode || '',
        });
      }

      showToast({
        variant: 'success',
        title: `${createdUser.role.charAt(0).toUpperCase() + createdUser.role.slice(1)} account created`,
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

  const roleTitle =
    selectedRole === 'doctor'
      ? 'Physician Account Registration'
      : selectedRole === 'manager'
        ? 'Clinic Manager Registration'
        : 'Patient Registration';

  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-lg flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-teal-700">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950">
            {roleTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">{ROLE_DESCRIPTIONS[selectedRole]}</p>
        </div>

        <Card>
          <div className="mb-5">
            <RoleToggle
              label="Create account as"
              value={selectedRole}
              onChange={handleRoleChange}
            />
          </div>

          {selectedRole !== 'patient' ? (
            <div className="mb-5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
              {authConfig.staffSelfRegistrationEnabled ? (
                <span>
                  {authConfig.staffCodeRequired
                    ? 'Staff onboarding requires the clinic authorization code configured by administration.'
                    : 'Preview & academic demo mode: Doctor and Manager accounts can be created directly here for testing.'}
                </span>
              ) : (
                <span className="text-red-700 font-medium">
                  Staff self-registration is restricted in production. Contact a clinic manager for
                  onboarding.
                </span>
              )}
            </div>
          ) : null}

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
              placeholder={
                selectedRole === 'doctor'
                  ? 'Dr. Sarah Jenkins'
                  : selectedRole === 'manager'
                    ? 'Marcus Vance'
                    : 'Clara Henderson'
              }
              required
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder={
                selectedRole === 'doctor'
                  ? 'dr.jenkins@oakhaven.med'
                  : selectedRole === 'manager'
                    ? 'manager@oakhaven.med'
                    : 'clara.henderson@example.com'
              }
              required
              error={errors.email?.message}
              {...register('email')}
            />

            {selectedRole === 'patient' ? (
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
            ) : null}

            {selectedRole === 'doctor' ? (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Clinical specialty"
                    type="text"
                    placeholder="Cardiology"
                    required
                    error={errors.specialty?.message}
                    {...register('specialty')}
                  />
                  <Input
                    label="Years of experience"
                    type="number"
                    min={0}
                    max={70}
                    placeholder="10"
                    error={errors.yearsOfExperience?.message}
                    {...register('yearsOfExperience')}
                  />
                </div>
                <Input
                  label="Qualifications"
                  type="text"
                  placeholder="MD, FACC"
                  required
                  error={errors.qualifications?.message}
                  {...register('qualifications')}
                />
              </>
            ) : null}

            {selectedRole !== 'patient' && authConfig.staffCodeRequired ? (
              <Input
                label="Clinic authorization code"
                type="password"
                placeholder="Enter staff onboarding code"
                required
                error={errors.staffCode?.message}
                {...register('staffCode')}
              />
            ) : null}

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
              Create {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Account
            </Button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link
              to={`/login?role=${selectedRole}`}
              className="font-semibold text-sky-700 hover:text-sky-900"
            >
              Sign in as {selectedRole}
            </Link>
          </div>
        </Card>
      </div>
    </PublicLayout>
  );
}
