import { INestApplication, StandardSchemaValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  it('GET /health', () => {
    return request(app.getHttpServer()).get('/health').expect(200).expect({ status: 'ok' });
  });

  it('GET /projects', async () => {
    const res = await request(app.getHttpServer()).get('/projects').expect(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /projects/:slug returns 404 for an unknown slug', () => {
    return request(app.getHttpServer()).get('/projects/nope').expect(404);
  });

  it('allows 60 requests a minute per client, then returns 429', async () => {
    for (let i = 0; i < 60; i++) await request(app.getHttpServer()).get('/health').expect(200);
    const res = await request(app.getHttpServer()).get('/health').expect(429);
    expect(Number(res.headers['retry-after'])).toBeGreaterThan(0);
  });

  afterEach(async () => {
    await app.close();
  });
});
