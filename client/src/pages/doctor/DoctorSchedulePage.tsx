import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { ErrorState, SkeletonRows } from '../../components/ui/States';
import { ScheduleEditor } from '../../components/schedules/ScheduleEditor';
import { fetchMySchedule, updateDoctorSchedule } from '../../services/schedule.service';
import { useToast } from '../../context/ToastContext';
import { ApiClientError } from '../../services/api';

export function DoctorSchedulePage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['my-schedule'],
    queryFn: fetchMySchedule,
  });

  const saveMutation = useMutation({
    mutationFn: (payload: Parameters<typeof updateDoctorSchedule>[1]) =>
      updateDoctorSchedule(data!.doctorId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['my-schedule'] });
      void queryClient.invalidateQueries({ queryKey: ['doctors'] });
      void queryClient.invalidateQueries({ queryKey: ['available-slots'] });
      showToast({
        variant: 'success',
        title: 'Schedule updated',
        description: 'Patients now see your updated weekly consultation slots.',
      });
    },
    onError: (err) => {
      showToast({
        variant: 'error',
        title: 'Failed to save schedule',
        description:
          err instanceof ApiClientError ? err.message : 'Please check time ranges and breaks.',
      });
    },
  });

  return (
    <AppShellLayout
      title="My Weekly Schedule"
      breadcrumb="Physician Portal / My Schedule"
    >
      {isLoading ? (
        <Card>
          <SkeletonRows rows={6} />
        </Card>
      ) : isError || !data ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : (
        <div className="space-y-4">
          <Card
            title="Clinic Consultation Hours"
            description="Configure active days, working hours, break windows, slot duration, and daily caps."
          >
            <ScheduleEditor
              schedules={data.schedules}
              isSaving={saveMutation.isPending}
              onSave={async (payload) => {
                await saveMutation.mutateAsync(payload);
              }}
            />
          </Card>
        </div>
      )}
    </AppShellLayout>
  );
}
