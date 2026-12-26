import React, { useEffect, useState } from 'react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { updateMyProfile } from '../../services/user.service';
import { ApiClientError } from '../../services/api';

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.profile?.phone || '');
  const [dateOfBirth, setDateOfBirth] = useState(user?.profile?.dateOfBirth || '');
  const [gender, setGender] = useState<
    'male' | 'female' | 'other' | 'prefer_not_to_say'
  >(
    (user?.profile?.gender as 'male' | 'female' | 'other' | 'prefer_not_to_say') ||
      'prefer_not_to_say'
  );
  const [address, setAddress] = useState(user?.profile?.address || '');

  const [qualifications, setQualifications] = useState(user?.profile?.qualifications || '');
  const [yearsOfExperience, setYearsOfExperience] = useState(
    String(user?.profile?.yearsOfExperience ?? 0)
  );
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [availabilityStatus, setAvailabilityStatus] = useState<'available' | 'unavailable'>(
    user?.profile?.availabilityStatus || 'available'
  );

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.profile?.phone || '');
    setDateOfBirth(user.profile?.dateOfBirth ? String(user.profile.dateOfBirth).slice(0, 10) : '');
    setGender(
      (user.profile?.gender as 'male' | 'female' | 'other' | 'prefer_not_to_say') ||
        'prefer_not_to_say'
    );
    setAddress(user.profile?.address || '');
    setQualifications(user.profile?.qualifications || '');
    setYearsOfExperience(String(user.profile?.yearsOfExperience ?? 0));
    setBio(user.profile?.bio || '');
    setAvailabilityStatus(user.profile?.availabilityStatus || 'available');
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSaving(true);
    try {
      const payload: Parameters<typeof updateMyProfile>[0] = { name: name.trim() };

      if (user?.role === 'patient') {
        payload.phone = phone.trim();
        payload.dateOfBirth = dateOfBirth.trim() ? dateOfBirth.trim() : null;
        payload.gender = gender;
        payload.address = address.trim();
      } else if (user?.role === 'doctor') {
        payload.qualifications = qualifications.trim();
        payload.yearsOfExperience = Number(yearsOfExperience) || 0;
        payload.bio = bio.trim();
        payload.availabilityStatus = availabilityStatus;
      }

      await updateMyProfile(payload);
      await refreshUser();
      showToast({
        variant: 'success',
        title: 'Profile updated',
        description: 'Your account details have been saved.',
      });
    } catch (error) {
      setErrorMsg(
        error instanceof ApiClientError
          ? error.message
          : 'Could not update profile. Please verify your entries.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppShellLayout title="Profile Settings" breadcrumb="Account / Profile">
      <div className="max-w-2xl space-y-6">
        <Card
          title="Account Summary"
          description="Your registered portal identity and active status"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-950">{user?.name}</p>
              <p className="text-xs text-slate-500">
                {user?.email} · <span className="capitalize">{user?.role}</span>
              </p>
            </div>
            {user ? <StatusBadge status={user.accountStatus} /> : null}
          </div>
        </Card>

        <Card title="Edit Details" description="Keep your contact and clinical details current">
          {errorMsg ? (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
            >
              {errorMsg}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            {user?.role === 'patient' ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+44 7700 900123"
                  />
                  <Input
                    label="Date of birth"
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                  />
                </div>
                <Select
                  label="Gender"
                  value={gender}
                  onChange={(e) =>
                    setGender(
                      e.target.value as 'male' | 'female' | 'other' | 'prefer_not_to_say'
                    )
                  }
                  options={[
                    { value: 'prefer_not_to_say', label: 'Prefer not to say' },
                    { value: 'female', label: 'Female' },
                    { value: 'male', label: 'Male' },
                    { value: 'other', label: 'Other' },
                  ]}
                />
                <Input
                  label="Residential address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address, city, postal code"
                />
              </>
            ) : null}

            {user?.role === 'doctor' ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Specialty"
                    value={user.profile?.specialty || ''}
                    disabled
                    helperText="Managed by Hospital Administration"
                  />
                  <Input
                    label="Qualifications"
                    value={qualifications}
                    onChange={(e) => setQualifications(e.target.value)}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Years of experience"
                    type="number"
                    min={0}
                    max={70}
                    value={yearsOfExperience}
                    onChange={(e) => setYearsOfExperience(e.target.value)}
                  />
                  <Select
                    label="Booking availability"
                    value={availabilityStatus}
                    onChange={(e) =>
                      setAvailabilityStatus(e.target.value as 'available' | 'unavailable')
                    }
                    options={[
                      { value: 'available', label: 'Available for bookings' },
                      { value: 'unavailable', label: 'Unavailable (paused)' },
                    ]}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-800">
                    Clinical bio
                  </label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-100"
                    placeholder="Brief clinical background for patients"
                  />
                </div>
              </>
            ) : null}

            <div className="pt-2 flex justify-end">
              <Button type="submit" isLoading={isSaving}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppShellLayout>
  );
}
