import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { BullBoardModule } from '@bull-board/nestjs';
import { ExpressAdapter } from '@bull-board/express';
import request from 'supertest';
import { App } from 'supertest/types';
import { bullBoardAuth } from './bull-board-auth.middleware';

// Levanta el panel real (sin colas ni Redis) para comprobar que el middleware
// protege tanto la página como su API interna.
describe('Protección de /admin/queues', () => {
  let app: INestApplication<App>;
  const paths = ['/admin/queues', '/admin/queues/api/queues'];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        BullBoardModule.forRoot({
          route: '/admin/queues',
          adapter: ExpressAdapter,
          middleware: bullBoardAuth,
        }),
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    delete process.env.BULL_BOARD_USER;
    delete process.env.BULL_BOARD_PASSWORD;
  });

  it.each(paths)('%s queda desactivado sin credenciales', async (path) => {
    await request(app.getHttpServer()).get(path).expect(404);
  });

  it.each(paths)('%s rechaza peticiones sin autorización', async (path) => {
    process.env.BULL_BOARD_USER = 'usuario-test';
    process.env.BULL_BOARD_PASSWORD = 'clave-test';

    await request(app.getHttpServer()).get(path).expect(401);
    await request(app.getHttpServer())
      .get(path)
      .auth('usuario-test', 'incorrecta')
      .expect(401);
  });

  it('permite la API del panel con credenciales correctas', async () => {
    process.env.BULL_BOARD_USER = 'usuario-test';
    process.env.BULL_BOARD_PASSWORD = 'clave-test';

    await request(app.getHttpServer())
      .get('/admin/queues/api/queues')
      .auth('usuario-test', 'clave-test')
      .expect(200);
  });
});
