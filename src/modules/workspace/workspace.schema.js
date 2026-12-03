import { z } from 'zod';

export const onboardingSchema = z.object({
  organizationName: z
    .string()
    .trim()
    .min(2, 'Company name must be at least 2 characters')
    .max(150),
  officialUrl: z
    .string()
    .trim()
    .url('Enter a valid URL (e.g. https://company.com)')
    .or(z.literal(''))
    .optional(),
  companySize: z.enum(['1-10', '11-50', '51-200', '201-500', '500+']),
  phoneRegion: z.string().trim().min(2).max(10), // e.g. "IN:+91"
  phoneNumber: z
    .string()
    .trim()
    .min(6, 'Enter a valid phone number')
    .max(20),
});