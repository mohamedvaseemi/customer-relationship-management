'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Globe,
  Loader2,
  MailCheck,
  Phone,
  Server,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { onboardingSchema } from '@/modules/workspace/workspace.schema';
import { apiClient } from '@/lib/apiClient';

const PHONE_REGIONS = [
  { value: 'IN:+91', label: '🇮🇳 +91 (IN)' },
  { value: 'US:+1', label: '🇺🇸 +1 (US)' },
  { value: 'AE:+971', label: '🇦🇪 +971 (UAE)' },
  { value: 'GB:+44', label: '🇬🇧 +44 (UK)' },
  { value: 'SG:+65', label: '🇸🇬 +65 (SG)' },
  { value: 'AU:+61', label: '🇦🇺 +61 (AU)' },
  { value: 'DE:+49', label: '🇩🇪 +49 (DE)' },
  { value: 'CA:+1', label: '🇨🇦 +1 (CA)' },
];

const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '500+'];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1 = Company, 2 = Email OTP
  const [submitting, setSubmitting] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [devHint, setDevHint] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('ap');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      organizationName: '',
      officialUrl: '',
      companySize: '1-10',
      phoneRegion: 'IN:+91',
      phoneNumber: '',
    },
  });

  async function onCompanySubmit(values) {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        region: selectedRegion,
      };
      const res = await apiClient.patch('/api/v1/workspace/onboarding', payload);
      setOtpEmail(res.data.otp.sentTo);
      setDevHint(res.data.otp.devOtp || '');
      toast.success(`Verification OTP sent to ${res.data.otp.sentTo}`);
      setStep(2);
    } catch (error) {
      toast.error(error.message || 'Could not save company details');
    } finally {
      setSubmitting(false);
    }
  }

  async function onVerifyOtp(e) {
    e.preventDefault();
    if (otpCode.trim().length !== 6) {
      toast.error('Please enter the 6-digit OTP');
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post('/api/v1/workspace/onboarding', {
        code: otpCode.trim(),
        region: selectedRegion,
      });
      toast.success('Email verified! Welcome to Kibon');
      window.localStorage.setItem('kibon_show_welcome', 'true');
      window.localStorage.setItem('Nexa_show_welcome', 'true');
      router.replace('/dashboard');
      router.refresh();
    } catch (error) {
      toast.error(error.message || 'Invalid OTP');
    } finally {
      setSubmitting(false);
    }
  }

  async function resendOtp() {
    try {
      const res = await apiClient.post('/api/v1/auth/otp/send', { purpose: 'onboarding' });
      setDevHint(res.data.devOtp || '');
      toast.success('New OTP sent to your email');
    } catch (error) {
      toast.error(error.message || 'Failed to resend OTP');
    }
  }

  const inputClass =
    'h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100';

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-zinc-950">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        {/* Step Indicator */}
        <div className="mb-6 flex items-center gap-2 text-xs font-medium">
          <span
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 ${
              step === 1
                ? 'bg-brand text-brand-fg'
                : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {step > 1 ? <CheckCircle2 className="h-3.5 w-3.5" /> : '1'} Company Details
          </span>
          <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
          <span
            className={`rounded-full px-2.5 py-1 ${
              step === 2
                ? 'bg-brand text-brand-fg'
                : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
            }`}
          >
            2 Email OTP
          </span>
        </div>

        {step === 1 ? (
          <>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-fg">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  Tell us about your company
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Quick setup before we verify your email and open your CRM.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit(onCompanySubmit)} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Company Name *
                </label>
                <input
                  type="text"
                  placeholder="Acme Technologies Pvt Ltd"
                  {...register('organizationName')}
                  className={inputClass}
                />
                {errors.organizationName && (
                  <p className="mt-1 text-xs text-red-600">{errors.organizationName.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  <Globe className="h-3.5 w-3.5 text-zinc-400" />
                  Official Website URL
                </label>
                <input
                  type="url"
                  placeholder="https://acme.com"
                  {...register('officialUrl')}
                  className={inputClass}
                />
                {errors.officialUrl && (
                  <p className="mt-1 text-xs text-red-600">{errors.officialUrl.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  <Users className="h-3.5 w-3.5 text-zinc-400" />
                  Company Size *
                </label>
                <select {...register('companySize')} className={inputClass}>
                  {COMPANY_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size} employees
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  <Phone className="h-3.5 w-3.5 text-zinc-400" />
                  Phone Number *
                </label>
                <div className="flex gap-2">
                  <select
                    {...register('phoneRegion')}
                    className="h-10 w-36 shrink-0 rounded-lg border border-zinc-200 bg-white px-2 text-xs text-zinc-900 outline-none focus:border-brand dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  >
                    {PHONE_REGIONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    placeholder="98765 43210"
                    {...register('phoneNumber')}
                    className={inputClass}
                  />
                </div>
                {errors.phoneNumber && (
                  <p className="mt-1 text-xs text-red-600">{errors.phoneNumber.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  <Server className="h-3.5 w-3.5 text-zinc-400" />
                  Data Storage Region *
                </label>
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className={inputClass}
                >
                  <option value="ap">🇮🇳 Asia Pacific (Mumbai / Singapore) — Fastest for APAC</option>
                  <option value="eu">🇪🇺 Europe (Frankfurt) — GDPR Compliant</option>
                  <option value="us">🇺🇸 Americas (N. Virginia) — Lowest latency for US/Americas</option>
                </select>
                <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                  All customer and CRM records will reside strictly inside this standalone cloud region.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-sm font-medium text-brand-fg transition hover:bg-brand-hover disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Continue &amp; Send Email OTP
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          </>
        ) : (
          <>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-fg">
                <MailCheck className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  Verify your email
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Enter the 6-digit code sent to <strong className="text-zinc-800 dark:text-zinc-200">{otpEmail}</strong>.
                </p>
              </div>
            </div>

            {devHint && (
              <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
                Dev mode OTP: <strong className="font-mono tracking-widest">{devHint}</strong>
              </div>
            )}

            <form onSubmit={onVerifyOtp} className="space-y-4">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="h-12 w-full rounded-lg border border-zinc-200 bg-white text-center font-mono text-xl tracking-[0.4em] text-zinc-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
              />

              <button
                type="submit"
                disabled={submitting}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-sm font-medium text-brand-fg transition hover:bg-brand-hover disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Verify &amp; Launch Dashboard
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Edit company info
                </button>
                <button
                  type="button"
                  onClick={resendOtp}
                  className="font-medium text-brand hover:underline"
                >
                  Resend OTP
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}