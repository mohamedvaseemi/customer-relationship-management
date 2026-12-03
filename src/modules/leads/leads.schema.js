import { z } from 'zod';

const optionalString = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v === '' ? null : v));

export const lifecycleStageEnum = z.enum(['LEAD', 'QUALIFIED', 'CUSTOMER', 'CHURNED']);

export const uuidParamSchema = z.string().uuid('Invalid ID format');

export const createLeadSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(100),
  lastName: optionalString(100),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Invalid email address')
    .max(255)
    .or(z.literal(''))
    .optional()
    .nullable()
    .transform((v) => (v === '' ? null : v)),
  phone: optionalString(30),
  companyId: z.string().uuid().optional().nullable(),
  leadSource: z.string().trim().max(50).default('MANUAL'),
  lifecycleStage: lifecycleStageEnum.default('LEAD'),
  assignedTo: z.string().uuid().optional().nullable(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  customFields: z.record(z.string(), z.unknown()).default({}),
});

export const updateLeadSchema = createLeadSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);

export const listLeadsQuerySchema = z.object({
  search: z.string().trim().optional(),
  stage: z.enum(['ALL', 'LEADS_ONLY', 'LEAD', 'QUALIFIED', 'CUSTOMER', 'CHURNED']).default('LEADS_ONLY'),
  assignedTo: z.string().uuid().optional(),
  source: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['createdAt', 'updatedAt', 'firstName']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});