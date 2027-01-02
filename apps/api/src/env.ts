import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  // Origin(s) of the Next.js app allowed by CORS, comma-separated
  WEB_ORIGIN: z
    .string()
    .default('http://localhost:3000')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
  DEVTO_USERNAME: z.string().default('sarahadewale'),
});

export type Env = z.infer<typeof envSchema>;
