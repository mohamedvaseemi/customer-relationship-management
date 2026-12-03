'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { lifecycleStageEnum } from '../leads.schema';

const leadFormSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(100),
  lastName: z.string().trim().max(100).optional().default(''),
  email: z.string().trim().email('Invalid email').or(z.literal('')).optional().default(''),
  phone: z.string().trim().max(30).optional().default(''),
  leadSource: z.string().trim().max(50).default('MANUAL'),
  lifecycleStage: lifecycleStageEnum.default('LEAD'),
  tagsText: z.string().optional().default(''),
});

const LEAD_SOURCES = ['MANUAL', 'WEBSITE', 'REFERRAL', 'LINKEDIN', 'COLD_CALL', 'CAMPAIGN'];

export function LeadForm({ initialData = null, onSubmit, isSubmitting = false, onCancel }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      leadSource: 'MANUAL',
      lifecycleStage: 'LEAD',
      tagsText: '',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        firstName: initialData.firstName || '',
        lastName: initialData.lastName || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        leadSource: initialData.leadSource || 'MANUAL',
        lifecycleStage: initialData.lifecycleStage || 'LEAD',
        tagsText: Array.isArray(initialData.tags) ? initialData.tags.join(', ') : '',
      });
    } else {
      reset({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        leadSource: 'MANUAL',
        lifecycleStage: 'LEAD',
        tagsText: '',
      });
    }
  }, [initialData, reset]);

  function handleFormSubmit(values) {
    const tags = values.tagsText
      ? values.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    onSubmit({
      firstName: values.firstName,
      lastName: values.lastName || null,
      email: values.email || null,
      phone: values.phone || null,
      leadSource: values.leadSource,
      lifecycleStage: values.lifecycleStage,
      tags,
    });
  }

  const inputClass =
    'h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100';

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="flex h-full flex-col justify-between">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              First name *
            </label>
            <input {...register('firstName')} placeholder="Arjun" className={inputClass} />
            {errors.firstName && (
              <p className="mt-1 text-xs text-red-600">{errors.firstName.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Last name
            </label>
            <input {...register('lastName')} placeholder="Kumar" className={inputClass} />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Email
          </label>
          <input type="email" {...register('email')} placeholder="arjun@company.com" className={inputClass} />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Phone
          </label>
          <input type="tel" {...register('phone')} placeholder="+91 98765 43210" className={inputClass} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Stage
            </label>
            <select {...register('lifecycleStage')} className={inputClass}>
              <option value="LEAD">Lead</option>
              <option value="QUALIFIED">Qualified</option>
              <option value="CUSTOMER">Customer</option>
              <option value="CHURNED">Churned</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Source
            </label>
            <select {...register('leadSource')} className={inputClass}>
              {LEAD_SOURCES.map((src) => (
                <option key={src} value={src}>
                  {src.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Tags (comma separated)
          </label>
          <input
            {...register('tagsText')}
            placeholder="enterprise, inbound, priority"
            className={inputClass}
          />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <button
          type="button"
          onClick={onCancel}
          className="h-9 rounded-md border border-zinc-200 px-3.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-9 items-center gap-1.5 rounded-md bg-indigo-600 px-4 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {initialData ? 'Save changes' : 'Create lead'}
        </button>
      </div>
    </form>
  );
}