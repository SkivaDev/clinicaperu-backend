import { Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service';

const failure = (code: string) =>
  new Prisma.PrismaClientInitializationError('sin conexión', '6', code);

describe('PrismaService.onModuleInit', () => {
  let service: PrismaService;
  let connect: jest.SpyInstance;

  beforeEach(() => {
    process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/prueba';
    jest.useFakeTimers();
    service = new PrismaService();
    connect = jest.spyOn(service, '$connect');
    jest.spyOn(service, '$executeRawUnsafe').mockResolvedValue(0);
  });

  afterEach(() => jest.useRealTimers());

  const init = async () => {
    const result = service.onModuleInit().then(
      () => 'ok',
      () => 'error',
    );
    await jest.runAllTimersAsync();
    return result;
  };

  it('reintenta si la base aún no responde', async () => {
    connect
      .mockRejectedValueOnce(failure('P1001'))
      .mockResolvedValue(undefined);

    await expect(init()).resolves.toBe('ok');
    expect(connect).toHaveBeenCalledTimes(2);
  });

  it('se rinde tras 5 intentos', async () => {
    connect.mockRejectedValue(failure('P1001'));

    await expect(init()).resolves.toBe('error');
    expect(connect).toHaveBeenCalledTimes(5);
  });

  it('no reintenta un error de credenciales', async () => {
    connect.mockRejectedValue(failure('P1000'));

    await expect(init()).resolves.toBe('error');
    expect(connect).toHaveBeenCalledTimes(1);
  });
});
