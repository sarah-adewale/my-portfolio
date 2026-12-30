import { StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import type { Env } from './env.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get<ConfigService<Env, true>>(ConfigService);

  app.enableCors({ origin: config.get('WEB_ORIGIN', { infer: true }) });
  app.useGlobalPipes(new StandardSchemaValidationPipe());

  await app.listen(config.get('PORT', { infer: true }));
}
// Not awaited at the top level: Vercel loads this module and only routes requests to the server once
// the module has finished evaluating, so a top-level `await` around listen() hangs every request.
bootstrap().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
