/**
 * Datos base de prueba (ficticios). Seguro de repetir: si la base ya está
 * cargada no crea nada. Todo ocurre en una transacción.
 *
 *   npx prisma db seed
 *
 * Variables opcionales:
 *   SEED_ADMIN_PASSWORD, SEED_PATIENT_PASSWORD, SEED_DOCTOR_PASSWORD
 *   SEED_UPDATE_PASSWORDS=true  -> reaplica esas contraseñas a las cuentas
 */
import * as bcrypt from 'bcrypt';
import {
  PrismaClient,
  Prisma,
  Doctor as DoctorRow,
  User,
  Clinic,
} from '@prisma/client';
import { config } from 'dotenv';
import * as data from './seed-data';
import {
  assertSafeDatabase,
  daysFromNow,
  DAY_MS,
  slotTimes,
} from './seed-utils';

config();

const prisma = new PrismaClient();
const SLOT_DAYS_AHEAD = 30;

const passwords = {
  ADMIN: process.env.SEED_ADMIN_PASSWORD || 'admin123',
  PATIENT: process.env.SEED_PATIENT_PASSWORD || 'patient123',
  DOCTOR: process.env.SEED_DOCTOR_PASSWORD || 'doctor123',
};

type Tx = Prisma.TransactionClient;
type Schedule = Prisma.ScheduleGetPayload<object>;
type Doctor = DoctorRow & {
  user: User;
  specialtyName: string;
  schedules: Schedule[];
};

async function updatePasswords() {
  const accounts = {
    ADMIN: [data.ADMIN.dni],
    PATIENT: data.PATIENTS.map((patient) => patient[0]),
    DOCTOR: data.DOCTORS.map((doctor) => doctor.dni),
  };
  for (const role of ['ADMIN', 'PATIENT', 'DOCTOR'] as const) {
    await prisma.user.updateMany({
      where: { dni: { in: accounts[role] }, role },
      data: { passwordHash: await bcrypt.hash(passwords[role], 10) },
    });
  }
  console.log('🔑 Contraseñas de las cuentas de prueba actualizadas');
}

async function createPeople(tx: Tx, hashes: Record<string, string>) {
  const { dayOfBirth, ...admin } = data.ADMIN;
  await tx.user.create({
    data: {
      ...admin,
      dayOfBirth: new Date(dayOfBirth),
      role: 'ADMIN',
      passwordHash: hashes.ADMIN,
    },
  });

  const patients: User[] = [];
  for (const [
    dni,
    email,
    firstName,
    lastName,
    birth,
    gender,
    phone,
    photo,
  ] of data.PATIENTS) {
    patients.push(
      await tx.user.create({
        data: {
          dni,
          email,
          firstName,
          lastName,
          dayOfBirth: new Date(birth),
          gender,
          phone,
          profileImage: photo,
          role: 'PATIENT',
          passwordHash: hashes.PATIENT,
        },
      }),
    );
  }
  return patients;
}

async function createClinics(tx: Tx) {
  const clinics: Clinic[] = [];
  for (const [
    name,
    address,
    district,
    phone,
    email,
    isActive,
  ] of data.CLINICS) {
    clinics.push(
      await tx.clinic.create({
        data: {
          name,
          address,
          ubigeoDept: 'LIMA',
          ubigeoProv: 'LIMA',
          ubigeoDist: district,
          phone,
          email,
          isActive,
        },
      }),
    );
  }

  await tx.room.createMany({
    data: data.ROOMS.map(
      ([clinic, name, roomNumber, roomType, floor, capacity, equipment]) => ({
        clinicId: clinics[clinic].id,
        name,
        roomNumber,
        roomType,
        floor,
        capacity,
        equipment: [...equipment],
      }),
    ),
  });
  return clinics;
}

async function createDoctors(
  tx: Tx,
  clinics: { id: string }[],
  passwordHash: string,
) {
  const specialties = new Map<string, string>();
  for (const [name, description] of Object.entries(data.SPECIALTIES)) {
    const created = await tx.specialty.create({ data: { name, description } });
    specialties.set(name, created.id);
  }

  const doctors: Doctor[] = [];
  for (const d of data.DOCTORS) {
    const user = await tx.user.create({
      data: {
        dni: d.dni,
        email: d.email,
        firstName: d.firstName,
        lastName: d.lastName,
        dayOfBirth: new Date(d.dayOfBirth),
        gender: d.gender,
        profileImage:
          d.photo && `profile-images/default-doctors/${d.photo}.webp`,
        role: 'DOCTOR',
        passwordHash,
      },
    });
    const doctor = await tx.doctor.create({
      data: {
        userId: user.id,
        cmp: d.cmp,
        clinicId: clinics[d.clinic].id,
        specialtyId: specialties.get(d.specialty)!,
        yearsOfExperience: d.years,
        consultationPrice: d.price,
        rating: d.rating,
      },
    });
    const schedules: Schedule[] = [];
    for (const [dayOfWeek, startTime, endTime, slotMinutes] of d.week) {
      schedules.push(
        await tx.schedule.create({
          data: {
            doctorId: doctor.id,
            dayOfWeek,
            startTime,
            endTime,
            slotMinutes,
          },
        }),
      );
    }
    doctors.push({
      ...doctor,
      user,
      specialtyName: d.specialty,
      schedules,
    });
  }
  return doctors;
}

/** Se generan después de registrar las ausencias, para respetarlas. */
async function createFutureSlots(tx: Tx, doctors: Doctor[]) {
  const absences = await tx.doctorUnavailability.findMany();
  const slots: Prisma.SlotCreateManyInput[] = [];

  for (const doctor of doctors) {
    for (const schedule of doctor.schedules) {
      for (let day = 1; day <= SLOT_DAYS_AHEAD; day++) {
        const date = daysFromNow(day);
        if (date.getDay() !== schedule.dayOfWeek) continue;
        for (const time of slotTimes(date, schedule)) {
          const absent = absences.some(
            (a) =>
              a.doctorId === doctor.id &&
              time.startAt < a.endAt &&
              time.endAt > a.startAt,
          );
          if (!absent) slots.push({ scheduleId: schedule.id, ...time });
        }
      }
    }
  }
  const { count } = await tx.slot.createMany({ data: slots });
  return count;
}

/** Slot del propio doctor: futuro y libre, o uno pasado según su horario. */
async function slotFor(tx: Tx, doctor: Doctor, daysAgo?: number) {
  if (daysAgo === undefined) {
    return tx.slot.findFirstOrThrow({
      where: { status: 'FREE', schedule: { doctorId: doctor.id } },
      orderBy: { startAt: 'asc' },
    });
  }
  // Retrocede hasta el último día en que el doctor atiende
  for (let back = 0; back < 7; back++) {
    const date = new Date(Date.now() - (daysAgo + back) * DAY_MS);
    const schedule = doctor.schedules.find(
      (s) => s.dayOfWeek === date.getDay(),
    );
    if (schedule) {
      const [time] = slotTimes(date, schedule);
      return tx.slot.create({ data: { scheduleId: schedule.id, ...time } });
    }
  }
  throw new Error(`El doctor ${doctor.cmp} no tiene horarios`);
}

async function createAppointments(
  tx: Tx,
  doctors: Doctor[],
  patients: { id: string; firstName: string; lastName: string }[],
) {
  for (const [index, spec] of data.APPOINTMENTS.entries()) {
    const doctor = doctors[spec.doctor];
    const patient = patients[spec.patient];
    const slot = await slotFor(tx, doctor, spec.daysAgo);
    const before = (days: number) =>
      new Date(slot.startAt.getTime() - days * DAY_MS);

    const appointment = await tx.appointment.create({
      data: {
        userId: patient.id,
        doctorId: doctor.id,
        slotId: slot.id,
        status: spec.status,
        reason: spec.reason,
        notes: spec.notes,
        confirmedAt:
          spec.status === 'CANCELLED'
            ? null
            : spec.daysAgo
              ? before(3)
              : new Date(),
        attendedAt: spec.status === 'ATTENDED' ? slot.startAt : null,
        cancelledAt:
          spec.status === 'CANCELLED'
            ? spec.daysAgo
              ? before(2)
              : new Date()
            : null,
      },
    });
    // Una cita cancelada deja el horario libre
    if (spec.status !== 'CANCELLED') {
      await tx.slot.update({
        where: { id: slot.id },
        data: { status: 'BOOKED' },
      });
    }

    if (spec.payment) {
      await tx.payment.create({
        data: {
          appointmentId: appointment.id,
          amount: doctor.consultationPrice ?? 100,
          currency: 'PEN',
          paymentMethod: index % 2 === 0 ? 'SIMULATED_CARD' : 'CASH_AT_CLINIC',
          status: spec.payment,
          transactionId: `TXN-SEED-${index}`,
          paidAt:
            spec.payment === 'COMPLETED'
              ? spec.daysAgo
                ? slot.startAt
                : new Date()
              : null,
          metadata: {
            patientName: `${patient.firstName} ${patient.lastName}`,
            doctorName: `Dr(a). ${doctor.user.firstName} ${doctor.user.lastName}`,
            specialty: doctor.specialtyName,
            appointmentDate: slot.startAt,
          },
        },
      });
    }

    if (!spec.record) continue;
    const { attachments = [], ...fields } = spec.record;
    const record = await tx.medicalRecord.create({
      data: {
        ...fields,
        appointmentId: appointment.id,
        createdById: doctor.userId,
        attachments: attachments.map((file) => ({
          key: `medical-records/seed-${index}/${file.file}`,
          name: file.name,
          size: file.size,
          uploadedAt: slot.startAt,
        })),
      },
    });
    // Rastro de auditoría
    await tx.medicalRecordAccessLog.createMany({
      data: [
        { recordId: record.id, userId: doctor.userId, action: 'CREATE' },
        ...attachments.map((file) => ({
          recordId: record.id,
          userId: doctor.userId,
          action: 'UPLOAD_FILE' as const,
          metadata: { fileName: file.name, fileSize: file.size },
        })),
        { recordId: record.id, userId: patient.id, action: 'VIEW' },
      ],
    });
  }
}

async function createEmails(
  tx: Tx,
  patients: { email: string; firstName: string; lastName: string }[],
) {
  await tx.emailMessage.createMany({
    data: data.EMAILS.map(
      ([index, template, subject, status, attempts, daysAgo]) => {
        const patient = patients[index];
        const name = `${patient.firstName} ${patient.lastName}`;
        return {
          to: patient.email,
          subject,
          template,
          status,
          attempts,
          variables: { patientName: name, userName: name },
          sentAt: status === 'SENT' ? daysFromNow(-daysAgo) : null,
          lastError:
            status === 'SENT' || status === 'PENDING'
              ? null
              : 'Error de envío simulado',
        };
      },
    ),
  });
}

async function main() {
  assertSafeDatabase();

  if (await prisma.user.findUnique({ where: { dni: data.ADMIN.dni } })) {
    console.log('ℹ️  La base ya tiene los datos de prueba: no se creó nada.');
    if (process.env.SEED_UPDATE_PASSWORDS === 'true') await updatePasswords();
    return;
  }

  const hashes = {
    ADMIN: await bcrypt.hash(passwords.ADMIN, 10),
    PATIENT: await bcrypt.hash(passwords.PATIENT, 10),
    DOCTOR: await bcrypt.hash(passwords.DOCTOR, 10),
  };

  await prisma.$transaction(
    async (tx) => {
      const patients = await createPeople(tx, hashes);
      const clinics = await createClinics(tx);
      const doctors = await createDoctors(tx, clinics, hashes.DOCTOR);

      await tx.doctorUnavailability.createMany({
        data: data.UNAVAILABILITIES.map(([doctor, from, to, reason]) => ({
          doctorId: doctors[doctor].id,
          startAt: daysFromNow(from),
          endAt: daysFromNow(to),
          reason,
        })),
      });

      // Un horario antiguo, ya inactivo
      await tx.schedule.create({
        data: {
          doctorId: doctors[0].id,
          dayOfWeek: 2,
          startTime: '14:00',
          endTime: '18:00',
          slotMinutes: 30,
          isActive: false,
          effectiveFrom: daysFromNow(-90),
          effectiveTo: daysFromNow(-30),
        },
      });

      const slots = await createFutureSlots(tx, doctors);
      await createAppointments(tx, doctors, patients);
      await createEmails(tx, patients);

      console.log(
        `✅ ${clinics.length} clínicas, ${doctors.length} doctores, ` +
          `${patients.length} pacientes, ${slots} slots y ` +
          `${data.APPOINTMENTS.length} citas creadas`,
      );
    },
    { timeout: 120_000 },
  );
}

main()
  .catch((error) => {
    console.error(
      '❌ Error ejecutando seed:',
      error instanceof Error ? error.message : error,
    );
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
