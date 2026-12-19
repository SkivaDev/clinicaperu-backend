// Utilidades compartidas por los scripts de seed.

export const DAY_MS = 24 * 60 * 60 * 1000;

export const daysFromNow = (days: number) =>
  new Date(Date.now() + days * DAY_MS);

/** Los seeds crean cuentas de prueba: solo corren contra una base local. */
export function assertSafeDatabase(): void {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('Falta DATABASE_URL');

  const { hostname } = new URL(url);
  const local = ['localhost', '127.0.0.1', '[::1]', 'db', 'postgres'];
  if (!local.includes(hostname) && process.env.ALLOW_REMOTE_SEED !== 'true') {
    throw new Error(
      `Seed cancelado: la base "${hostname}" no es local. ` +
        'Si de verdad quieres ejecutarlo ahí, define ALLOW_REMOTE_SEED=true.',
    );
  }
}

/** Intervalos [inicio, fin) de un horario en la fecha indicada. */
export function slotTimes(
  date: Date,
  schedule: { startTime: string; endTime: string; slotMinutes: number },
): { startAt: Date; endAt: Date }[] {
  const at = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const result = new Date(date);
    result.setHours(hours, minutes, 0, 0);
    return result;
  };

  const times: { startAt: Date; endAt: Date }[] = [];
  const step = schedule.slotMinutes * 60000;
  const end = at(schedule.endTime).getTime();
  for (let t = at(schedule.startTime).getTime(); t + step <= end; t += step) {
    times.push({ startAt: new Date(t), endAt: new Date(t + step) });
  }
  return times;
}
