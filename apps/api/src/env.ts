import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  // Origin of the Next.js app, allowed by CORS
  WEB_ORIGIN: z.string().default('http://localhost:3000'),
  DEVTO_USERNAME: z.string().default('sarahadewale'),
});

export type Env = z.infer<typeof envSchema>;
