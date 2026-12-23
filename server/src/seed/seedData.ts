import bcrypt from 'bcryptjs';
import { User } from '../models/User.model.ts';
import { PatientProfile } from '../models/PatientProfile.model.ts';
import { DoctorProfile } from '../models/DoctorProfile.model.ts';
import { DoctorSchedule } from '../models/DoctorSchedule.model.ts';
import { Appointment } from '../models/Appointment.model.ts';
import { Notification } from '../models/Notification.model.ts';
import { generateBookingReference } from '../utils/bookingRef.ts';
import { logger } from '../utils/logger.ts';

export const DEMO_PASSWORD = 'DemoUser123!';

function addDaysFormatted(base: Date, daysOffset: number): string {
  const d = new Date(base.getTime() + daysOffset * 24 * 60 * 60 * 1000);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function nextWeekdayDate(base: Date, minDaysAhead: number, allowedDays: number[]): string {
  for (let offset = minDaysAhead; offset < minDaysAhead + 21; offset += 1) {
    const candidate = new Date(base.getTime() + offset * 24 * 60 * 60 * 1000);
    if (allowedDays.includes(candidate.getDay())) {
      return addDaysFormatted(base, offset);
    }
  }
  return addDaysFormatted(base, minDaysAhead);
}

export async function seedDatabase(options: { reset?: boolean } = {}): Promise<{
  seeded: boolean;
}> {
  if (options.reset) {
    await Promise.all([
      Notification.deleteMany({}),
      Appointment.deleteMany({}),
      DoctorSchedule.deleteMany({}),
      DoctorProfile.deleteMany({}),
      PatientProfile.deleteMany({}),
      User.deleteMany({}),
    ]);
  } else {
    const existingCount = await User.countDocuments({});
    if (existingCount > 0) {
      return { seeded: false };
    }
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // 1. Clinic Manager
  const manager = await User.create({
    name: 'Alieu Badjie',
    email: 'manager@teranga.med',
    passwordHash,
    role: 'manager',
    accountStatus: 'active',
  });

  // 2. Doctors (Gambian physicians across clinic departments)
  const doctorSeeds = [
    {
      name: 'Dr. Fatoumatta Touray',
      email: 'dr.touray@teranga.med',
      specialty: 'Cardiology',
      qualifications: 'MD, FACC',
      yearsOfExperience: 14,
      duration: 30,
      bio: 'Senior cardiologist specializing in preventive cardiovascular consultations, hypertension reviews, and outpatient rhythm follow-ups.',
      avatarUrl: '/src/assets/images/doctor_fatoumatta_fixed_1798039987788.jpg',
      days: [1, 2, 3, 4, 5],
      startTime: '08:30',
      endTime: '16:30',
      breaks: [{ startTime: '12:30', endTime: '13:30' }],
    },
    {
      name: 'Dr. Lamin Jallow',
      email: 'dr.jallow@teranga.med',
      specialty: 'Pediatrics',
      qualifications: 'MD, FAAP',
      yearsOfExperience: 11,
      duration: 30,
      bio: 'Attending pediatrician focused on child wellness visits, immunization reviews, developmental milestones, and family care.',
      avatarUrl: '/src/assets/images/doctor_lamin_pediatrics_1798039962136.jpg',
      days: [1, 2, 3, 4, 5],
      startTime: '09:00',
      endTime: '17:00',
      breaks: [{ startTime: '13:00', endTime: '14:00' }],
    },
    {
      name: 'Dr. Mariama Njie',
      email: 'dr.njie@teranga.med',
      specialty: 'Maternal & Antenatal Care',
      qualifications: 'MD, FWACS',
      yearsOfExperience: 10,
      duration: 30,
      bio: 'Obstetrics and maternal health specialist providing antenatal checkups, pregnancy wellness monitoring, and postnatal reviews.',
      avatarUrl: '/src/assets/images/doctor_mariama_maternal_1798039963349.jpg',
      days: [1, 2, 3, 4, 5, 6],
      startTime: '08:00',
      endTime: '15:30',
      breaks: [{ startTime: '12:00', endTime: '13:00' }],
    },
    {
      name: 'Dr. Ebrima Ceesay',
      email: 'dr.ceesay@teranga.med',
      specialty: 'Medical Consultations & Reports',
      qualifications: 'MBBS, MRCGP',
      yearsOfExperience: 15,
      duration: 20,
      bio: 'Lead consulting physician conducting general clinical evaluations, physical checkups, official medical reports, and specialist referrals.',
      avatarUrl: '',
      days: [1, 2, 3, 4, 5, 6],
      startTime: '08:00',
      endTime: '17:00',
      breaks: [{ startTime: '12:20', endTime: '13:20' }],
    },
    {
      name: 'Dr. Modou Bojang',
      email: 'dr.bojang@teranga.med',
      specialty: 'Optical & Eye Care',
      qualifications: 'MD, Ophth',
      yearsOfExperience: 9,
      duration: 25,
      bio: 'Clinical optometrist and eye care specialist conducting vision acuity testing, retinal screenings, and optical consultations.',
      avatarUrl: '',
      days: [1, 2, 3, 4, 5],
      startTime: '08:30',
      endTime: '16:00',
      breaks: [{ startTime: '12:30', endTime: '13:30' }],
    },
    {
      name: 'Dr. Isatou Sanneh',
      email: 'dr.sanneh@teranga.med',
      specialty: 'Diagnostic Laboratory & Examinations',
      qualifications: 'MBBS, MSc Path',
      yearsOfExperience: 12,
      duration: 20,
      bio: 'Clinical laboratory physician overseeing diagnostic blood work, specimen examinations, screening panels, and lab report reviews.',
      avatarUrl: '',
      days: [1, 2, 3, 4, 5, 6],
      startTime: '08:00',
      endTime: '16:00',
      breaks: [{ startTime: '12:00', endTime: '12:40' }],
    },
  ];

  const createdDoctors: Array<{
    userId: typeof manager._id;
    doctorId: typeof manager._id;
    name: string;
    days: number[];
  }> = [];

  for (const d of doctorSeeds) {
    const docUser = await User.create({
      name: d.name,
      email: d.email,
      passwordHash,
      role: 'doctor',
      accountStatus: 'active',
    });
    const docProfile = await DoctorProfile.create({
      user: docUser._id,
      specialty: d.specialty,
      qualifications: d.qualifications,
      yearsOfExperience: d.yearsOfExperience,
      bio: d.bio,
      consultationDurationMinutes: d.duration,
      availabilityStatus: 'available',
      accountStatus: 'active',
      avatarUrl: d.avatarUrl,
    });
    await DoctorSchedule.insertMany(
      d.days.map((day) => ({
        doctor: docProfile._id,
        dayOfWeek: day,
        startTime: d.startTime,
        endTime: d.endTime,
        breakPeriods: d.breaks,
        appointmentDurationMinutes: d.duration,
        isActive: true,
      }))
    );
    createdDoctors.push({
      userId: docUser._id,
      doctorId: docProfile._id,
      name: d.name,
      days: d.days,
    });
  }

  // 3. Patients
  const patientSeeds = [
    {
      name: 'Awa Sowe',
      email: 'patient@teranga.med',
      phone: '+220 712 4810',
      gender: 'female' as const,
      address: '18 Bertil Harding Highway, Bakau',
    },
    {
      name: 'Ousman Cham',
      email: 'ousman.cham@example.com',
      phone: '+220 984 3341',
      gender: 'male' as const,
      address: '18 Bertil Harding Highway, Kanifing',
    },
    {
      name: 'Kumba Darboe',
      email: 'kumba.darboe@example.com',
      phone: '+220 345 8824',
      gender: 'female' as const,
      address: '14 Kombo Sillah Drive, Serrekunda',
    },
    {
      name: 'Momodou Bah',
      email: 'momodou.bah@example.com',
      phone: '+220 621 7703',
      gender: 'male' as const,
      address: '90 Banjul Road, Brusubi',
    },
  ];

  const createdPatients: Array<{ id: typeof manager._id; name: string }> = [];
  for (const p of patientSeeds) {
    const pUser = await User.create({
      name: p.name,
      email: p.email,
      passwordHash,
      role: 'patient',
      accountStatus: 'active',
    });
    await PatientProfile.create({
      user: pUser._id,
      phone: p.phone,
      gender: p.gender,
      address: p.address,
    });
    createdPatients.push({ id: pUser._id, name: p.name });
  }

  // 4. Appointments across all statuses and clinic departments
  const now = new Date();
  const futureDay1 = nextWeekdayDate(now, 1, [1, 2, 3, 4, 5]);
  const futureDay2 = nextWeekdayDate(now, 2, [1, 2, 3, 4, 5]);
  const futureDay3 = nextWeekdayDate(now, 4, [1, 2, 3, 4, 5]);
  const pastDay1 = addDaysFormatted(now, -2);
  const pastDay2 = addDaysFormatted(now, -4);
  const pastDay3 = addDaysFormatted(now, -7);

  const apptRecords = [
    {
      patient: createdPatients[0].id,
      doctor: createdDoctors[0].doctorId,
      doctorUserId: createdDoctors[0].userId,
      date: futureDay1,
      startTime: '09:30',
      endTime: '10:00',
      status: 'Approved' as const,
      reason: 'Annual blood pressure & cardiovascular follow-up consultation',
    },
    {
      patient: createdPatients[0].id,
      doctor: createdDoctors[2].doctorId,
      doctorUserId: createdDoctors[2].userId,
      date: futureDay2,
      startTime: '10:00',
      endTime: '10:30',
      status: 'Pending' as const,
      reason: 'Scheduled second-trimester antenatal wellness visit',
    },
    {
      patient: createdPatients[1].id,
      doctor: createdDoctors[4].doctorId,
      doctorUserId: createdDoctors[4].userId,
      date: futureDay1,
      startTime: '10:10',
      endTime: '10:35',
      status: 'Pending' as const,
      reason: 'Comprehensive optical screening and visual acuity test',
    },
    {
      patient: createdPatients[2].id,
      doctor: createdDoctors[5].doctorId,
      doctorUserId: createdDoctors[5].userId,
      date: futureDay3,
      startTime: '09:00',
      endTime: '09:20',
      status: 'Approved' as const,
      reason: 'Full blood panel laboratory examination and diagnostic review',
    },
    {
      patient: createdPatients[0].id,
      doctor: createdDoctors[3].doctorId,
      doctorUserId: createdDoctors[3].userId,
      date: pastDay1,
      startTime: '09:00',
      endTime: '09:20',
      status: 'Completed' as const,
      reason: 'Full medical consultation and employment fitness report',
    },
    {
      patient: createdPatients[1].id,
      doctor: createdDoctors[3].doctorId,
      doctorUserId: createdDoctors[3].userId,
      date: pastDay2,
      startTime: '14:00',
      endTime: '14:20',
      status: 'Completed' as const,
      reason: 'Follow-up general checkup and travel medical certificate',
    },
    {
      patient: createdPatients[2].id,
      doctor: createdDoctors[2].doctorId,
      doctorUserId: createdDoctors[2].userId,
      date: pastDay2,
      startTime: '11:00',
      endTime: '11:30',
      status: 'Cancelled' as const,
      reason: 'Maternal check-up rescheduled by patient',
    },
    {
      patient: createdPatients[3].id,
      doctor: createdDoctors[0].doctorId,
      doctorUserId: createdDoctors[0].userId,
      date: pastDay3,
      startTime: '14:30',
      endTime: '15:00',
      status: 'Rejected' as const,
      reason: 'Requested cardiology slot unavailable due to regional clinic rounds',
      rejectionReason: 'Physician conducting hospital outreach rounds; please rebook next week.',
    },
    {
      patient: createdPatients[3].id,
      doctor: createdDoctors[1].doctorId,
      doctorUserId: createdDoctors[1].userId,
      date: pastDay1,
      startTime: '15:00',
      endTime: '15:30',
      status: 'No-show' as const,
      reason: 'Pediatric immunization and wellness follow-up visit',
    },
  ];

  for (const item of apptRecords) {
    const appt = await Appointment.create({
      bookingReference: generateBookingReference(now),
      patient: item.patient,
      doctor: item.doctor,
      appointmentDate: item.date,
      startTime: item.startTime,
      endTime: item.endTime,
      status: item.status,
      reason: item.reason,
      rejectionReason: item.rejectionReason || '',
      ...(item.status === 'Cancelled'
        ? {
            cancellationInfo: {
              cancelledBy: item.patient,
              cancelledByRole: 'patient',
              reason: 'Schedule conflict',
              cancelledAt: new Date(now.getTime() - 48 * 60 * 60 * 1000),
            },
          }
        : {}),
      statusHistory: [
        {
          status: 'Pending',
          changedBy: item.patient,
          changedByRole: 'patient',
          note: 'Appointment request submitted',
          changedAt: new Date(now.getTime() - 72 * 60 * 60 * 1000),
        },
        ...(item.status !== 'Pending'
          ? [
              {
                status: item.status,
                changedBy:
                  item.status === 'Cancelled' ? item.patient : item.doctorUserId,
                changedByRole:
                  item.status === 'Cancelled' ? ('patient' as const) : ('doctor' as const),
                note: item.rejectionReason || `Status updated to ${item.status}`,
                changedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000),
              },
            ]
          : []),
      ],
    });

    await Notification.create({
      recipient: item.patient,
      type:
        item.status === 'Approved'
          ? 'appointment_approved'
          : item.status === 'Rejected'
            ? 'appointment_rejected'
            : item.status === 'Completed'
              ? 'appointment_completed'
              : item.status === 'Cancelled'
                ? 'appointment_cancelled'
                : item.status === 'No-show'
                  ? 'appointment_no_show'
                  : 'appointment_requested',
      title: `Appointment ${item.status} (${appt.bookingReference})`,
      message: `Booking for ${item.date} at ${item.startTime} is currently ${item.status}.`,
      relatedAppointment: appt._id,
      isRead: item.status === 'Completed' || item.status === 'Cancelled',
    });

    if (item.status === 'Pending') {
      await Notification.create({
        recipient: item.doctorUserId,
        type: 'appointment_requested',
        title: `New appointment request (${appt.bookingReference})`,
        message: `Pending review for ${item.date} at ${item.startTime}.`,
        relatedAppointment: appt._id,
        isRead: false,
      });
    }
  }

  logger.info('Seeded Teranga Hospital demonstration dataset');
  return { seeded: true };
}
