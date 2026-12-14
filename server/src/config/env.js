import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5050),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  // Optional: without a key, reset links are only shown in development (never emailed).
  RESEND_API_KEY: z.string().optional(),
  // Alternative to Resend, e.g. Gmail: smtps://you%40gmail.com:APP_PASSWORD@smtp.gmail.com:465
  SMTP_URL: z.string().optional(),
  EMAIL_FROM: z.string().default('PlacementPal <onboarding@resend.dev>'),
});

// In tests the DB URI comes from mongodb-memory-server, so give safe defaults.
const raw =
  process.env.NODE_ENV === 'test'
    ? {
        MONGODB_URI: 'mongodb://placeholder',
        JWT_SECRET: 'test-secret-test-secret-test-secret-123',
        ...process.env,
      }
    : process.env;

const parsed = envSchema.safeParse(raw);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  for (const issue of parsed.error.issues) {
    console.error(`   - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = Object.freeze({
  ...parsed.data,
  isProd: parsed.data.NODE_ENV === 'production',
  isTest: parsed.data.NODE_ENV === 'test',
});
