import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { Button } from '../components/ui/Button';
import { useAuth, getDefaultDashboardRoute } from '../context/AuthContext';

interface FeaturedSpecialist {
  name: string;
  specialty: string;
  qualifications: string;
  experience: string;
  consultationLength: string;
  availability: string;
  imageSrc: string;
}

const FEATURED_SPECIALISTS: FeaturedSpecialist[] = [
  {
    name: 'Dr. Sarah Jenkins',
    specialty: 'Cardiology',
    qualifications: 'MD, FACC',
    experience: '14 years experience',
    consultationLength: '30 min slots',
    availability: 'Mon, Wed, Fri · 08:30–16:30',
    imageSrc: '/src/assets/images/doctor_cardiology_1796048632559.jpg',
  },
  {
    name: 'Dr. Elias Thorne',
    specialty: 'Pediatrics',
    qualifications: 'MD, FAAP',
    experience: '11 years experience',
    consultationLength: '25 min slots',
    availability: 'Mon–Thu · 09:00–17:00',
    imageSrc: '/src/assets/images/doctor_pediatrics_1796048633170.jpg',
  },
  {
    name: 'Dr. Maya Adeyemi',
    specialty: 'Dermatology',
    qualifications: 'MD, Board Certified',
    experience: '9 years experience',
    consultationLength: '20 min slots',
    availability: 'Tue, Thu, Sat · 08:00–15:00',
    imageSrc: '/src/assets/images/doctor_dermatology_1796048634259.jpg',
  },
];

const CLINIC_SPECIALTIES = [
  {
    code: '01',
    name: 'Cardiology & Vascular Clinic',
    description:
      'Preventive cardiac consultations, follow-up evaluations, and scheduled outpatient assessments.',
    window: 'Mon–Fri · 30-min consultations',
  },
  {
    code: '02',
    name: 'Family & General Practice',
    description:
      'Primary outpatient care, routine health checks, and coordinated specialist referrals.',
    window: 'Mon–Sat · 20-min consultations',
  },
  {
    code: '03',
    name: 'Pediatrics & Adolescent Care',
    description:
      'Dedicated child wellness visits, developmental check-ins, and timely parent scheduling.',
    window: 'Mon–Fri · 25-min consultations',
  },
  {
    code: '04',
    name: 'Dermatology Outpatient Unit',
    description:
      'Structured skin consultations with predictable slot intervals and follow-up tracking.',
    window: 'Tue–Sat · 20-min consultations',
  },
  {
    code: '05',
    name: 'Orthopedics & Sports Mobility',
    description:
      'Joint, spine, and musculoskeletal outpatient evaluations with assigned specialist schedules.',
    window: 'Mon, Wed, Fri · 30-min consultations',
  },
  {
    code: '06',
    name: 'Internal Medicine',
    description:
      'Comprehensive adult outpatient consultations coordinated under unified clinic hours.',
    window: 'Mon–Fri · 30-min consultations',
  },
];

function ResilientImage({
  src,
  alt,
  fallbackTitle,
  className,
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-500 p-6 text-center ${className}`}
      >
        <Stethoscope className="h-8 w-8 text-sky-700 mb-2" aria-hidden="true" />
        <p className="text-xs font-medium text-slate-700">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const primaryDestination =
    isAuthenticated && user ? getDefaultDashboardRoute(user.role) : '/register';

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-6 py-2">
              <div className="space-y-6">
                <p className="text-xs font-semibold tracking-wide text-sky-800">
                  Oakhaven Medical Centre · Outpatient Scheduling Platform
                </p>
                <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl leading-[1.1]">
                  Structured medical appointments, confirmed without phone queues.
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  Browse attending specialists, inspect real clinic hours, reserve an open slot, and
                  track every booking from request to completion with a unique verification
                  reference.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to={primaryDestination}>
                  <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    {isAuthenticated ? 'Go to My Portal' : 'Schedule an Appointment'}
                  </Button>
                </Link>
                <a href="#physicians">
                  <Button variant="outline" size="lg">
                    View Specialists
                  </Button>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-72 sm:h-96 lg:h-full min-h-[340px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <ResilientImage
                  src="/src/assets/images/hero_medical_centre_1796048632212.jpg"
                  alt="Oakhaven Medical Centre sunlit outpatient reception atrium"
                  fallbackTitle="Oakhaven Medical Centre"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Operational Summary Strip */}
          <div className="mt-12 grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/70 sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Outpatient Clinic Hours</p>
              <p className="mt-1 font-mono text-lg font-semibold text-slate-950 tabular-nums">
                08:00 – 19:00
              </p>
              <p className="mt-0.5 text-xs text-slate-600">Monday through Saturday</p>
            </div>
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Booking Reference Format</p>
              <p className="mt-1 font-mono text-lg font-semibold text-slate-950 tabular-nums">
                MED-2026-A7K92X
              </p>
              <p className="mt-0.5 text-xs text-slate-600">Unique verification per visit</p>
            </div>
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Appointment Workflow</p>
              <p className="mt-1 font-mono text-lg font-semibold text-slate-950 tabular-nums">
                6 Verified States
              </p>
              <p className="mt-0.5 text-xs text-slate-600">Pending to Completed audit trail</p>
            </div>
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Conflict Protection</p>
              <p className="mt-1 font-mono text-lg font-semibold text-slate-950 tabular-nums">
                Zero Double-Bookings
              </p>
              <p className="mt-0.5 text-xs text-slate-600">Server & database slot locking</p>
            </div>
          </div>
        </div>
      </section>

      {/* Specialist Directory Preview */}
      <section id="physicians" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-teal-700">Attending Physicians</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Specialists accepting outpatient bookings
            </h2>
          </div>
          <Link
            to={primaryDestination}
            className="text-sm font-medium text-sky-800 hover:text-sky-950 hover:underline underline-offset-4 whitespace-nowrap"
          >
            Sign in to check live slots →
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {FEATURED_SPECIALISTS.map((doc) => (
            <article
              key={doc.name}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="aspect-square w-full overflow-hidden bg-slate-100">
                <ResilientImage
                  src={doc.imageSrc}
                  alt={`${doc.name}, ${doc.specialty}`}
                  fallbackTitle={doc.name}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-teal-800">{doc.specialty}</span>
                    <span aria-hidden="true">·</span>
                    <span>{doc.qualifications}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-950">
                    {doc.name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {doc.experience} · {doc.consultationLength}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 tabular-nums">{doc.availability}</span>
                  <Link
                    to={primaryDestination}
                    className="text-xs font-semibold text-sky-700 hover:text-sky-900 whitespace-nowrap"
                  >
                    Request slot
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Clinical Specialties Bento Grid */}
      <section id="specialties" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-sky-800">Outpatient Departments</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Coordinated scheduling across six core clinical services
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Each department maintains configurable working hours, scheduled break windows, and
              consultation intervals managed centrally by clinic administration.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            {CLINIC_SPECIALTIES.map((spec, idx) => (
              <div
                key={spec.code}
                className={`rounded-xl border border-slate-200 bg-slate-50/50 p-6 flex flex-col justify-between ${
                  idx === 0 ? 'md:col-span-2 bg-white' : ''
                }`}
              >
                <div>
                  <p className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                    {spec.code}.
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-slate-950">
                    {spec.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{spec.description}</p>
                </div>
                <p className="mt-5 text-xs font-medium text-slate-500 tabular-nums">{spec.window}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-teal-700">Appointment Workflow</p>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            From slot selection to confirmed visit in three steps
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="font-mono text-xs font-semibold text-sky-700 tabular-nums">01.</p>
            <h3 className="mt-3 font-display text-base font-semibold text-slate-950">
              Select a specialist and open time slot
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Filter physicians by specialty, choose an available date, and view only unreserved
              slots outside scheduled clinic breaks.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="font-mono text-xs font-semibold text-sky-700 tabular-nums">02.</p>
            <h3 className="mt-3 font-display text-base font-semibold text-slate-950">
              Receive a unique booking reference
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Your request enters Pending review with an immediate reference code such as{' '}
              <span className="font-mono text-xs text-slate-900">MED-2026-A7K92X</span> and instant
              notifications.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="font-mono text-xs font-semibold text-sky-700 tabular-nums">03.</p>
            <h3 className="mt-3 font-display text-base font-semibold text-slate-950">
              Physician review and visit tracking
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Your doctor approves or declines the request, updates your visit status upon
              attendance, and reception verifies your reference on arrival.
            </p>
          </div>
        </div>
      </section>

      {/* Trust & Contact Section */}
      <section id="contact" className="border-t border-slate-200 bg-slate-950 text-slate-100">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-teal-300">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Role-Based Access & Data Minimization</span>
              </div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Dedicated portals for patients, attending physicians, and clinic managers
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
                Every appointment action is validated server-side with strict role permissions,
                preventing unauthorized status changes, booking collisions, or cross-patient record
                access.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link to="/register">
                  <Button>Create Patient Account</Button>
                </Link>
                <Link to="/login">
                  <Button
                    variant="outline"
                    className="border-slate-700 bg-slate-900 text-white hover:bg-slate-800 hover:border-slate-600"
                  >
                    Staff & Patient Sign In
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-white">
                Reception & Scheduling Desk
              </h3>
              <div className="space-y-3 text-sm text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                  <span>420 Mercer Avenue, Suite 100, Medical District</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                  <span className="tabular-nums">Monday – Saturday, 08:00 – 19:00</span>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                  <span className="tabular-nums">+1 (555) 239-4800</span>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                  <span>appointments@oakhaven.med</span>
                </div>
                <div className="flex items-start gap-3 pt-2 border-t border-slate-800">
                  <CalendarCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                    aria-hidden="true"
                  />
                  <span className="text-xs text-slate-400">
                    Online cancellations are supported up to 12 hours prior to the scheduled slot.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
