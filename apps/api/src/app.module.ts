import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { ArticlesModule } from './articles/articles.module.js';
import { envSchema } from './env.js';
import { ProjectsModule } from './projects/projects.module.js';
import { RateLimitGuard } from './rate-limit.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: envSchema }),
    ArticlesModule,
    ProjectsModule,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useClass: RateLimitGuard }],
})
export class AppModule {}
