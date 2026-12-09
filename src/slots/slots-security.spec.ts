import { Role } from '@prisma/client';
import { SlotsController } from './slots.controller';
import { SlotsService } from './slots.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PrismaService } from '../prisma/prisma.service';

describe('Seguridad de /slots', () => {
  const findMany = jest.fn().mockResolvedValue([]);
  const findUnique = jest.fn().mockResolvedValue({ id: 'slot-1' });
  const service = new SlotsService({
    slot: { findMany, findUnique },
  } as unknown as PrismaService);

  const sensitive = ['passwordHash', 'dni', 'email', 'phone', 'appointment'];

  it.each([
    ['listado', () => service.getAvailableSlots(), findMany],
    ['detalle', () => service.getSlotById('slot-1'), findUnique],
  ])('el %s no pide datos sensibles', async (_name, run, query) => {
    await run();

    const args = JSON.stringify(query.mock.calls[0]);
    expect(args).not.toContain('"user":true');
    for (const field of sensitive) {
      expect(args).not.toContain(`"${field}"`);
    }
  });

  it('la generación de slots exige sesión de administrador', () => {
    const handler = Object.getOwnPropertyDescriptor(
      SlotsController.prototype,
      'generateSlots',
    )!.value as object;

    expect(Reflect.getMetadata('__guards__', handler)).toEqual([
      JwtAuthGuard,
      RolesGuard,
    ]);
    expect(Object.values(Reflect.getMetadataKeys(handler))).toContain('roles');
    expect(Reflect.getMetadata('roles', handler)).toEqual([Role.ADMIN]);
  });
});
