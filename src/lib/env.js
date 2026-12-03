import { z } from 'zod';

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    DATABASE_URL_AP: z.string().min(1, 'DATABASE_URL_AP is required'),
    DATABASE_URL_EU: z.string().min(1, 'DATABASE_URL_EU is required'),
    DATABASE_URL_US: z.string().min(1, 'DATABASE_URL_US is required'),
    JWT_SECRET: z.string().min(5, 'JWT_SECRET must be atleast 32 characters'), //32
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
    throw new Error('Invalid environment variables');
}

export const env = parsed.data;