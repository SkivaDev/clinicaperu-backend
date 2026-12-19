/**
 * Historial de 6 meses para que los reportes tengan datos. Ejecutar después de
 * `prisma db seed`. Seguro de repetir: si ya se cargó, no crea nada.
 *
 *   pnpm seed:reports
 */
import {
  PrismaClient,
  Prisma,
  AppointmentStatus,
  RecordType,
} from '@prisma/client';
import { config } from 'dotenv';
import { assertSafeDatabase, daysFromNow, slotTimes } from './seed-utils';

config();

const prisma = new PrismaClient();

const HISTORY_DAYS = 180;
const EXTRA_PATIENTS = 20;
const NEW_WITH_APPOINTMENT = 15;
const MARKER_EMAIL = 'patient100@example.com';

const DIAGNOSES = [
  'Hipertensión arterial controlada',
  'Diabetes mellitus tipo 2',
  'Infección respiratoria aguda',
  'Gastritis crónica',
  'Migraña',
  'Dermatitis atópica',
  'Conjuntivitis alérgica',
  'Lumbalgia mecánica',
  'Ansiedad generalizada',
  'Faringitis aguda',
  'Otitis media',
  'Rinitis alérgica',
  'Artritis reumatoide',
  'Hipotiroidismo',
  'Asma bronquial',
];
const RECORD_TYPES: RecordType[] = [
  'CONSULTATION',
  'CONSULTATION',
  'FOLLOW_UP',
  'EMERGENCY',
];
// Proporción de estados de las citas pasadas
const PAST_STATUSES: AppointmentStatus[] = [
  'ATTENDED',
  'ATTENDED',
  'ATTENDED',
  'ATTENDED',
  'CANCELLED',
  'NO_SHOW',
];
const FIRST_NAMES = ['Juan', 'María', 'Carlos', 'Ana', 'Luis', 'Carmen'];
const LAST_NAMES = [
  'García',
  'Rodríguez',
  'López',
  'Martínez',
  'Pérez',
  'González',
];

const random = (max: number) => Math.floor(Math.random() * max);
const pick = <T>(list: T[]): T => list[random(list.length)];

type Tx = Prisma.TransactionClient;
type Schedule = Prisma.ScheduleGetPayload<{
  include: { doctor: { include: { user: true; specialty: true } } };
}>;
type Patient = { id: string; firstName: string; lastName: string };

/** Horas libres de un día. El doctor sale siempre del horario. */
function candidates(schedules: Schedule[], date: Date, taken: Set<string>) {
  return schedules
    .filter((schedule) => schedule.dayOfWeek === date.getDay())
    .flatMap((schedule) =>
      slotTimes(date, schedule).map((time) => ({ schedule, ...time })),
    )
    .filter((c) => !taken.has(`${c.schedule.id}|${c.startAt.toISOString()}`));
}

async function book(
  tx: Tx,
  taken: Set<string>,
  choice: ReturnType<typeof candidates>[number],
  patient: Patient,
  status: AppointmentStatus,
) {
  const { schedule, startAt, endAt } = choice;
  const { doctor } = schedule;
  taken.add(`${schedule.id}|${startAt.toISOString()}`);

  const past = startAt < new Date();
  const diagnosis = pick(DIAGNOSES);
  const dayBefore = new Date(startAt.getTime() - 24 * 60 * 60 * 1000);

  const slot = await tx.slot.create({
    data: {
      scheduleId: schedule.id,
      startAt,
      endAt,
      status: status === 'CANCELLED' ? 'FREE' : 'BOOKED',
    },
  });
  const appointment = await tx.appointment.create({
    data: {
      userId: patient.id,
      doctorId: doctor.id,
      slotId: slot.id,
      status,
      reason: diagnosis,
      notes: past ? 'Consulta registrada' : 'Consulta programada',
      confirmedAt: status === 'CANCELLED' ? null : dayBefore,
      attendedAt: status === 'ATTENDED' ? startAt : null,
      cancelledAt: status === 'CANCELLED' ? dayBefore : null,
    },
  });

  if (status === 'ATTENDED') {
    await tx.medicalRecord.create({
      data: {
        appointmentId: appointment.id,
        createdById: doctor.userId,
        recordType: pick(RECORD_TYPES),
        diagnosis,
        prescription: 'Tratamiento indicado según diagnóstico',
        notes: `Consulta de ${doctor.specialty.name}`,
        vitalSigns: {
          bloodPressure: `${110 + random(30)}/${70 + random(20)}`,
          heartRate: 60 + random(40),
          temperature: Number((36 + Math.random() * 1.5).toFixed(1)),
          weight: 50 + random(50),
          height: 150 + random(40),
        },
      },
    });
  }

  if (status === 'ATTENDED' || status === 'CONFIRMED') {
    const paid = status === 'ATTENDED' || Math.random() > 0.3;
    await tx.payment.create({
      data: {
        appointmentId: appointment.id,
        amount: doctor.consultationPrice ?? 100,
        currency: 'PEN',
        paymentMethod: pick(['SIMULATED_CARD', 'CASH_AT_CLINIC'] as const),
        status: paid ? 'COMPLETED' : 'PENDING',
        transactionId: `TXN-REP-${slot.id}`,
        paidAt: paid ? (past ? startAt : new Date()) : null,
        metadata: {
          patientName: `${patient.firstName} ${patient.lastName}`,
          doctorName: `${doctor.user.firstName} ${doctor.user.lastName}`,
          specialty: doctor.specialty.name,
          appointmentDate: startAt,
        },
      },
    });
  }
}

async function main() {
  assertSafeDatabase();

  if (await prisma.user.findUnique({ where: { email: MARKER_EMAIL } })) {
    console.log(
      'ℹ️  Los datos de reportes ya están cargados: no se creó nada.',
    );
    return;
  }

  await prisma.$transaction(
    async (tx) => {
      const schedules = await tx.schedule.findMany({
        where: { isActive: true },
        include: { doctor: { include: { user: true, specialty: true } } },
      });
      const patients = await tx.user.findMany({ where: { role: 'PATIENT' } });
      if (!schedules.length || !patients.length) {
        throw new Error(
          'Primero ejecuta el seed principal: npx prisma db seed',
        );
      }

      const taken = new Set(
        (
          await tx.slot.findMany({
            select: { scheduleId: true, startAt: true },
          })
        ).map((s) => `${s.scheduleId}|${s.startAt.toISOString()}`),
      );
      let total = 0;

      // Pasado: de 0 a 4 citas por día
      for (let daysAgo = HISTORY_DAYS; daysAgo >= 1; daysAgo--) {
        const date = daysFromNow(-daysAgo);
        for (let i = random(5); i > 0; i--) {
          const free = candidates(schedules, date, taken);
          if (!free.length) break;
          await book(
            tx,
            taken,
            pick(free),
            pick(patients),
            pick(PAST_STATUSES),
          );
          total++;
        }
      }

      // Próxima semana: citas confirmadas
      for (let day = 1; day <= 7; day++) {
        const free = await tx.slot.findMany({
          where: {
            status: 'FREE',
            appointment: null,
            startAt: { gte: daysFromNow(day - 1), lt: daysFromNow(day) },
          },
          take: 40,
        });
        for (const slot of free.sort(() => Math.random() - 0.5).slice(0, 3)) {
          const schedule = schedules.find((s) => s.id === slot.scheduleId);
          if (!schedule) continue;
          // Reutiliza el hueco libre ya generado
          await tx.slot.delete({ where: { id: slot.id } });
          await book(
            tx,
            taken,
            { schedule, startAt: slot.startAt, endAt: slot.endAt },
            pick(patients),
            'CONFIRMED',
          );
          total++;
        }
      }

      // Pacientes nuevos, para las métricas de crecimiento
      for (let i = 0; i < EXTRA_PATIENTS; i++) {
        const patient = await tx.user.create({
          data: {
            email: `patient${100 + i}@example.com`,
            passwordHash: 'sin-acceso', // no permite iniciar sesión
            dni: `${10000000 + i}`,
            firstName: pick(FIRST_NAMES),
            lastName: pick(LAST_NAMES),
            dayOfBirth: new Date(1970 + random(35), random(12), 1 + random(28)),
            gender: i % 2 === 0 ? 'MALE' : 'FEMALE',
            role: 'PATIENT',
            phone: `+519${80000000 + random(9999999)}`,
          },
        });
        if (i >= NEW_WITH_APPOINTMENT) continue;

        let free: ReturnType<typeof candidates> = [];
        while (!free.length) {
          free = candidates(schedules, daysFromNow(-1 - random(30)), taken);
        }
        await book(tx, taken, pick(free), patient, 'ATTENDED');
        total++;
      }

      // Rating simulado según la actividad
      for (const doctorId of new Set(schedules.map((s) => s.doctorId))) {
        const attended = await tx.appointment.count({
          where: { doctorId, status: 'ATTENDED' },
        });
        const rating = 4 + Math.min(attended / 100, 0.7) + Math.random() * 0.3;
        await tx.doctor.update({
          where: { id: doctorId },
          data: { rating: Number(rating.toFixed(1)) },
        });
      }

      console.log(
        `✅ ${total} citas y ${EXTRA_PATIENTS} pacientes nuevos creados`,
      );
    },
    { timeout: 300_000 },
  );
}

main()
  .catch((error) => {
    console.error(
      '❌ Error agregando datos de reportes:',
      error instanceof Error ? error.message : error,
    );
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
