import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.string().min(1),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success && typeof window === 'undefined') {
  throw new Error(
    `❌ Invalid env: ${JSON.parse(parsed.error.message)[0].message}`,
  );
}

export const NODE_ENV = process.env.NODE_ENV!;
