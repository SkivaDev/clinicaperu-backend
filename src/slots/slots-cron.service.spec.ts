import { SlotsCronService } from './slots-cron.service';
import { SlotGeneratorService } from './slot-generator.service';

describe('SlotsCronService.onApplicationBootstrap', () => {
  const build = (generate: jest.Mock) =>
    new SlotsCronService({
      generateUpcomingSlots: generate,
    } as unknown as SlotGeneratorService);

  it('completa los próximos 30 días al arrancar', () => {
    const generate = jest
      .fn()
      .mockResolvedValue({ totalSlotsCreated: 0, errors: [] });

    build(generate).onApplicationBootstrap();

    expect(generate).toHaveBeenCalledWith(30);
  });

  it('no espera a que termine ni rompe el arranque si falla', () => {
    const generate = jest.fn().mockRejectedValue(new Error('sin base'));

    expect(build(generate).onApplicationBootstrap()).toBeUndefined();
  });
});
