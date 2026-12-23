import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  MapPin,
  Phone,
  Mail,
  Stethoscope,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { Button } from '../components/ui/Button';
import { useAuth, getDefaultDashboardRoute } from '../context/AuthContext';

interface FeaturedSpecialist {
  name: string;
  specialty: string;
  qualifications: string;
  availability: string;
  imageSrc: string;
}

const FEATURED_SPECIALISTS: FeaturedSpecialist[] = [
  {
    name: 'Dr. Fatoumatta Touray',
    specialty: 'Cardiology',
    qualifications: 'MD, FACC',
    availability: 'Mon–Fri · 08:30–16:30',
    imageSrc: '/src/assets/images/doctor_fatoumatta_fixed_1798039987788.jpg',
  },
  {
    name: 'Dr. Lamin Jallow',
    specialty: 'Pediatrics',
    qualifications: 'MD, FAAP',
    availability: 'Mon–Fri · 09:00–17:00',
    imageSrc: '/src/assets/images/doctor_lamin_pediatrics_1798039962136.jpg',
  },
  {
    name: 'Dr. Mariama Njie',
    specialty: 'Maternal & Antenatal Care',
    qualifications: 'MD, FWACS',
    availability: 'Mon–Sat · 08:00–15:30',
    imageSrc: '/src/assets/images/doctor_mariama_maternal_1798039963349.jpg',
  },
];

const CLINIC_SPECIALTIES = [
  {
    code: '01',
    name: 'Maternal & Antenatal Care',
    window: 'Mon–Sat · 30 min',
  },
  {
    code: '02',
    name: 'Medical Consultations & Reports',
    window: 'Mon–Sat · 20 min',
  },
  {
    code: '03',
    name: 'Diagnostic Laboratory & Examinations',
    window: 'Mon–Sat · 20 min',
  },
  {
    code: '04',
    name: 'Optical & Eye Care',
    window: 'Mon–Fri · 25 min',
  },
  {
    code: '05',
    name: 'Cardiology & Vascular Clinic',
    window: 'Mon–Fri · 30 min',
  },
  {
    code: '06',
    name: 'Pediatrics & Child Care',
    window: 'Mon–Fri · 30 min',
  },
  {
    code: '07',
    name: 'Dermatology & Preventive Medicine',
    window: 'Tue–Sat · 20 min',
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
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-6 py-2">
              <div className="space-y-6">
                <p className="text-xs font-semibold tracking-wide text-sky-800">
                  Teranga Hospital · Kanifing, The Gambia
                </p>
                <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl leading-[1.1]">
                  Structured medical appointments, confirmed without phone queues.
                </h1>
                <p className="max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
                  Select a specialist, reserve an open slot, and track your visit with a booking
                  reference.
                </p>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-4">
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
                  src="/src/assets/images/hero_teranga_hospital_1798039961948.jpg"
                  alt="Teranga Hospital sunlit outpatient reception atrium"
                  fallbackTitle="Teranga Hospital"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Operational Summary Strip */}
          <div className="mt-14 grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/70 sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
            <div className="p-6">
              <p className="text-xs font-medium text-slate-500">Outpatient Hours</p>
              <p className="mt-1.5 font-mono text-lg font-semibold text-slate-950 tabular-nums">
                08:00 – 19:00
              </p>
            </div>
            <div className="p-6">
              <p className="text-xs font-medium text-slate-500">Booking Reference</p>
              <p className="mt-1.5 font-mono text-lg font-semibold text-slate-950 tabular-nums">
                MED-2026-A7K92X
              </p>
            </div>
            <div className="p-6">
              <p className="text-xs font-medium text-slate-500">Visit Lifecycle</p>
              <p className="mt-1.5 font-mono text-lg font-semibold text-slate-950 tabular-nums">
                6 Tracked States
              </p>
            </div>
            <div className="p-6">
              <p className="text-xs font-medium text-slate-500">Slot Locking</p>
              <p className="mt-1.5 font-mono text-lg font-semibold text-slate-950 tabular-nums">
                Zero Overlaps
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Specialist Directory Preview */}
      <section id="physicians" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-teal-700">Attending Physicians</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Specialists accepting bookings
            </h2>
          </div>
          <Link
            to={primaryDestination}
            className="text-sm font-medium text-sky-800 hover:text-sky-950 hover:underline underline-offset-4 whitespace-nowrap"
          >
            Check live slots →
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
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
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-teal-800">{doc.specialty}</span>
                    <span aria-hidden="true">·</span>
                    <span>{doc.qualifications}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-slate-950">
                    {doc.name}
                  </h3>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 tabular-nums">{doc.availability}</span>
                  <Link
                    to={primaryDestination}
                    className="text-xs font-semibold text-sky-700 hover:text-sky-900 whitespace-nowrap"
                  >
                    Book →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Clinical Specialties Bento Grid */}
      <section id="specialties" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-sky-800">Hospital Departments</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Seven clinical services under one roof
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {CLINIC_SPECIALTIES.map((spec, idx) => (
              <div
                key={spec.code}
                className={`rounded-xl border border-slate-200 bg-slate-50/50 p-7 flex flex-col justify-between min-h-[156px] ${
                  idx === 0 || idx === 6 ? 'md:col-span-2 bg-white' : ''
                }`}
              >
                <div>
                  <p className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                    {spec.code}.
                  </p>
                  <h3 className="mt-3 font-display text-lg font-semibold text-slate-950">
                    {spec.name}
                  </h3>
                </div>
                <p className="mt-8 text-xs font-medium text-slate-500 tabular-nums">
                  {spec.window}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-semibold text-teal-700">Appointment Workflow</p>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Three steps to your visit
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-8">
            <p className="font-mono text-xs font-semibold text-sky-700 tabular-nums">01.</p>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-950">
              Choose specialist & slot
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              View live open consultation times by department.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-8">
            <p className="font-mono text-xs font-semibold text-sky-700 tabular-nums">02.</p>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-950">
              Get a booking reference
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Track your request with an instant{' '}
              <span className="font-mono text-xs text-slate-900">MED-YYYY-XXXXXX</span> code.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-8">
            <p className="font-mono text-xs font-semibold text-sky-700 tabular-nums">03.</p>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-950">
              Verify & attend
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Receive doctor confirmation and check in on arrival.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="border-t border-slate-200 bg-slate-950 text-slate-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Portals for patients, physicians, and hospital management
              </h2>
              <p className="max-w-lg text-sm leading-relaxed text-slate-300">
                Sign in with your role or create a patient account to get started.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link to="/register">
                  <Button>Create Patient Account</Button>
                </Link>
                <Link to="/login">
                  <Button
                    variant="outline"
                    className="border-slate-700 bg-slate-800 text-black hover:text-white hover:bg-slate-700 hover:border-slate-600"
                  >
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/80 p-7 space-y-4">
              <h3 className="font-display text-base font-semibold text-white">
                Reception Desk
              </h3>
              <div className="space-y-3.5 text-sm text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                  <span>18 Bertil Harding Highway, Kanifing, The Gambia</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                  <span className="tabular-nums">Monday – Saturday, 08:00 – 19:00</span>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                  <span className="tabular-nums">+220 449 6200</span>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                  <span>appointments@teranga.med</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
