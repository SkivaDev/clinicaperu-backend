// Datos ficticios que carga prisma/seed.ts. Para agregar registros basta con
// añadir una línea a la lista correspondiente.

export const ADMIN = {
  dni: '12345678',
  email: 'admin@example.com',
  firstName: 'Admin',
  lastName: 'GOD',
  dayOfBirth: '1990-01-01',
  gender: 'MALE',
  profileImage: 'profile-images/default-admins/admin.webp',
} as const;

// dni, correo, nombre, apellido, nacimiento, género, teléfono, foto
export const PATIENTS = [
  [
    '87654321',
    'paciente@example.com',
    'Juan',
    'Pérez García',
    '2000-05-10',
    'MALE',
    null,
    'profile-images/default-patients/patientUno.webp',
  ],
  [
    '45678901',
    'maria.lopez@example.com',
    'María',
    'López Sánchez',
    '1995-08-15',
    'FEMALE',
    '+51987654321',
    null,
  ],
  [
    '56789012',
    'carlos.torres@example.com',
    'Carlos',
    'Torres Mendoza',
    '1988-03-20',
    'MALE',
    '+51998765432',
    null,
  ],
  [
    '67890123',
    'ana.rodriguez@example.com',
    'Ana',
    'Rodríguez Flores',
    '1992-11-05',
    'FEMALE',
    '+51976543210',
    null,
  ],
  [
    '78901234',
    'pedro.martinez@example.com',
    'Pedro',
    'Martínez Díaz',
    '1985-06-12',
    'MALE',
    null,
    null,
  ],
  [
    '89012345',
    'lucia.garcia@example.com',
    'Lucía',
    'García Pérez',
    '1998-09-25',
    'FEMALE',
    '+51965432109',
    null,
  ],
  [
    '90123456',
    'roberto.silva@example.com',
    'Roberto',
    'Silva Castro',
    '1975-02-18',
    'MALE',
    null,
    null,
  ],
  [
    '01234567',
    'sofia.ramirez@example.com',
    'Sofía',
    'Ramírez Luna',
    '2005-12-30',
    'FEMALE',
    '+51954321098',
    null,
  ],
] as const;

// nombre, dirección, distrito, teléfono, correo, activa
export const CLINICS = [
  [
    'Clínica San Pablo Perú',
    'Av. El Polo 789, Santiago de Surco, Lima',
    'SANTIAGO DE SURCO',
    '01-610-3333',
    'contacto@sanpabloperu.example.com',
    true,
  ],
  [
    'Centro Médico El Sol',
    'Jr. Las Flores 567',
    'MIRAFLORES',
    '01-567-8901',
    'info@centroelsol.example.com',
    true,
  ],
  [
    'Policlínico Norte',
    'Av. Los Alisos 890',
    'LOS OLIVOS',
    '01-789-0123',
    'admin@policliniconorte.example.com',
    false,
  ],
  [
    'Clínica Internacional',
    'Av. Guardia Civil 2345',
    'SAN BORJA',
    '01-345-6789',
    'contacto@internacional.example.com',
    true,
  ],
  [
    'Centro de Salud Esperanza',
    'Jr. Esperanza 456',
    'VILLA EL SALVADOR',
    '01-456-7890',
    null,
    true,
  ],
] as const;

// índice de clínica, nombre, número, tipo, piso, capacidad, equipamiento
export const ROOMS = [
  [
    0,
    'Consultorio 101',
    '101',
    'CONSULTATION',
    1,
    1,
    ['Escritorio', 'Camilla', 'Estetoscopio'],
  ],
  [
    0,
    'Consultorio 202',
    '202',
    'CONSULTATION',
    2,
    1,
    ['Escritorio', 'Camilla'],
  ],
  [
    0,
    'Consultorio 303',
    '303',
    'SURGERY',
    3,
    2,
    ['Mesa quirúrgica', 'Monitor signos vitales', 'Lámpara quirúrgica'],
  ],
  [
    0,
    'Laboratorio Central',
    'LAB-1',
    'LABORATORY',
    1,
    5,
    ['Centrífuga', 'Microscopio', 'Refrigerador biomédico'],
  ],
  [
    1,
    'Consultorio A1',
    'A1',
    'CONSULTATION',
    1,
    1,
    ['Escritorio', 'Camilla', 'Computadora'],
  ],
  [
    1,
    'Consultorio A2',
    'A2',
    'CONSULTATION',
    1,
    1,
    ['Escritorio', 'Camilla', 'Oftalmoscopio'],
  ],
  [
    1,
    'Sala de Emergencias',
    'ER-1',
    'EMERGENCY',
    1,
    3,
    ['Desfibrilador', 'Monitor', 'Camillas'],
  ],
  [
    3,
    'Consultorio 401',
    '401',
    'CONSULTATION',
    4,
    1,
    ['Escritorio', 'Camilla', 'Tensiómetro'],
  ],
  [
    3,
    'Consultorio 402',
    '402',
    'CONSULTATION',
    4,
    1,
    ['Escritorio', 'Camilla', 'Nebulizador'],
  ],
  [
    3,
    'UCI Principal',
    'ICU-1',
    'ICU',
    5,
    8,
    ['Ventiladores', 'Monitores cardíacos', 'Bombas de infusión'],
  ],
  [
    3,
    'Sala de Radiología',
    'RAD-1',
    'RADIOLOGY',
    2,
    2,
    ['Equipo de rayos X', 'Ecógrafo', 'Tomógrafo'],
  ],
  [
    4,
    'Consultorio General 1',
    'CG-1',
    'CONSULTATION',
    1,
    1,
    ['Escritorio', 'Camilla'],
  ],
  [
    4,
    'Consultorio General 2',
    'CG-2',
    'CONSULTATION',
    1,
    1,
    ['Escritorio', 'Camilla', 'Estetoscopio'],
  ],
] as const;

export const SPECIALTIES = {
  'Medicina General':
    'Especialidad médica que se enfoca en la atención integral del paciente, abarcando la prevención, diagnóstico y tratamiento de enfermedades comunes, así como la promoción de la salud en todas las etapas de la vida.',
  Pediatría:
    'Especialidad médica que se encarga del cuidado integral de la salud de niños y adolescentes desde el nacimiento hasta los 18 años.',
  Ginecología:
    'Especialidad médica que se centra en la salud del sistema reproductor femenino y el tratamiento de enfermedades ginecológicas.',
  Traumatología:
    'Especialidad que trata lesiones del sistema musculoesquelético, fracturas, luxaciones y traumatismos.',
  Dermatología:
    'Especialidad médica dedicada al diagnóstico y tratamiento de enfermedades de la piel, cabello y uñas.',
  Oftalmología:
    'Especialidad médica que estudia y trata las enfermedades del ojo y sus anexos.',
  Neurología:
    'Especialidad que se ocupa del diagnóstico y tratamiento de enfermedades del sistema nervioso.',
  Psiquiatría:
    'Especialidad médica dedicada al estudio, diagnóstico y tratamiento de trastornos mentales.',
  Otorrinolaringología:
    'Especialidad que trata enfermedades del oído, nariz y garganta.',
  Urología:
    'Especialidad que se encarga del estudio y tratamiento del aparato urinario y reproductor masculino.',
  Endocrinología:
    'Especialidad que estudia las hormonas y trata enfermedades del sistema endocrino.',
} as const;

// Horario: [día (1=lunes … 6=sábado), inicio, fin, minutos por cita]
type Week = [number, string, string, number][];

export const DOCTORS: {
  dni: string;
  email: string;
  firstName: string;
  lastName: string;
  dayOfBirth: string;
  gender: 'MALE' | 'FEMALE';
  photo?: string;
  cmp: number;
  clinic: number; // índice en CLINICS
  specialty: keyof typeof SPECIALTIES;
  years: number;
  price: number;
  rating: number;
  week: Week;
}[] = [
  {
    dni: '44556677',
    email: 'dr.ramirez@example.com',
    firstName: 'Carlos',
    lastName: 'Ramírez Lopez',
    dayOfBirth: '1980-03-12',
    gender: 'MALE',
    photo: 'doctortv',
    cmp: 12345,
    clinic: 0,
    specialty: 'Medicina General',
    years: 15,
    price: 150,
    rating: 3.5,
    week: [
      [1, '08:00', '12:00', 30],
      [5, '09:00', '13:00', 30],
      [6, '08:00', '14:00', 30],
    ],
  },
  {
    dni: '99887766',
    email: 'dra.gomez@example.com',
    firstName: 'María',
    lastName: 'Gómez Fernández',
    dayOfBirth: '1985-07-22',
    gender: 'FEMALE',
    photo: 'doctor5',
    cmp: 67890,
    clinic: 0,
    specialty: 'Pediatría',
    years: 10,
    price: 120,
    rating: 4.5,
    week: [
      [3, '14:00', '18:00', 30],
      [6, '09:00', '13:00', 30],
    ],
  },
  {
    dni: '11223344',
    email: 'dra.fernandez@example.com',
    firstName: 'Laura',
    lastName: 'Fernández Vega',
    dayOfBirth: '1982-09-14',
    gender: 'FEMALE',
    photo: 'doctor7',
    cmp: 11111,
    clinic: 1,
    specialty: 'Ginecología',
    years: 12,
    price: 140,
    rating: 4.8,
    week: [
      [2, '10:00', '14:00', 45],
      [4, '15:00', '19:00', 45],
    ],
  },
  {
    dni: '22334455',
    email: 'dr.gonzalez@example.com',
    firstName: 'Miguel',
    lastName: 'González Ríos',
    dayOfBirth: '1978-05-20',
    gender: 'MALE',
    photo: 'doctor2',
    cmp: 22222,
    clinic: 3,
    specialty: 'Traumatología',
    years: 18,
    price: 160,
    rating: 4.6,
    week: [
      [1, '14:00', '18:00', 30],
      [3, '09:00', '13:00', 30],
      [6, '08:00', '12:00', 30],
    ],
  },
  {
    dni: '33445566',
    email: 'dra.sanchez@example.com',
    firstName: 'Patricia',
    lastName: 'Sánchez Morales',
    dayOfBirth: '1987-01-08',
    gender: 'FEMALE',
    photo: 'doctor8',
    cmp: 33333,
    clinic: 0,
    specialty: 'Dermatología',
    years: 8,
    price: 130,
    rating: 4.3,
    week: [
      [2, '08:00', '12:00', 30],
      [4, '16:00', '20:00', 30],
      [5, '14:00', '18:00', 30],
    ],
  },
  {
    dni: '55667788',
    email: 'dr.herrera@example.com',
    firstName: 'Jorge',
    lastName: 'Herrera Castro',
    dayOfBirth: '1975-11-22',
    gender: 'MALE',
    photo: 'doctor3',
    cmp: 44444,
    clinic: 1,
    specialty: 'Oftalmología',
    years: 20,
    price: 150,
    rating: 4.9,
    week: [
      [1, '09:00', '13:00', 20],
      [3, '15:00', '19:00', 20],
      [4, '10:00', '14:00', 20],
    ],
  },
  {
    dni: '66778899',
    email: 'dr.mendoza@example.com',
    firstName: 'Ricardo',
    lastName: 'Mendoza Silva',
    dayOfBirth: '1980-04-15',
    gender: 'MALE',
    photo: 'doctor1',
    cmp: 55555,
    clinic: 3,
    specialty: 'Neurología',
    years: 16,
    price: 180,
    rating: 4.7,
    week: [[2, '15:00', '19:00', 60]],
  },
  {
    dni: '77889900',
    email: 'dra.ortiz@example.com',
    firstName: 'Elena',
    lastName: 'Ortiz Paredes',
    dayOfBirth: '1984-07-30',
    gender: 'FEMALE',
    photo: 'doctor6',
    cmp: 66666,
    clinic: 0,
    specialty: 'Psiquiatría',
    years: 11,
    price: 170,
    rating: 4.5,
    week: [
      [3, '10:00', '14:00', 60],
      [5, '10:00', '14:00', 60],
    ],
  },
  {
    dni: '88990011',
    email: 'dr.vargas@example.com',
    firstName: 'Andrés',
    lastName: 'Vargas Luna',
    dayOfBirth: '1979-12-05',
    gender: 'MALE',
    photo: 'doctor9',
    cmp: 77777,
    clinic: 4,
    specialty: 'Otorrinolaringología',
    years: 14,
    price: 125,
    rating: 4.4,
    week: [[1, '16:00', '20:00', 30]],
  },
  {
    dni: '99001122',
    email: 'dr.castro@example.com',
    firstName: 'Fernando',
    lastName: 'Castro Medina',
    dayOfBirth: '1981-02-28',
    gender: 'MALE',
    photo: 'doctor10',
    cmp: 88888,
    clinic: 3,
    specialty: 'Urología',
    years: 13,
    price: 155,
    rating: 4.6,
    week: [
      [2, '08:00', '12:00', 45],
      [4, '14:00', '18:00', 45],
      [6, '09:00', '13:00', 45],
    ],
  },
  {
    dni: '10111213',
    email: 'dra.rojas@example.com',
    firstName: 'Daniela',
    lastName: 'Rojas Torres',
    dayOfBirth: '1986-08-17',
    gender: 'FEMALE',
    cmp: 99999,
    clinic: 1,
    specialty: 'Endocrinología',
    years: 9,
    price: 145,
    rating: 4.7,
    week: [
      [3, '08:00', '12:00', 45],
      [5, '15:00', '19:00', 45],
    ],
  },
];

// Ausencias: [índice de doctor, inicio en días, fin en días, motivo]
export const UNAVAILABILITIES = [
  [1, 5, 7, 'Vacaciones programadas'],
  [3, 2, 3, 'Conferencia internacional'],
  [6, 10, 12, 'Capacitación especializada'],
  [0, -60, -53, 'Vacaciones (históricas)'],
  [2, -45, -44, 'Congreso médico internacional'],
] as const;

type Appointment = {
  patient: number; // índice en PATIENTS
  doctor: number; // índice en DOCTORS
  status: 'CONFIRMED' | 'ATTENDED' | 'CANCELLED';
  daysAgo?: number; // sin valor: cita futura
  reason: string;
  notes: string;
  payment?: 'COMPLETED' | 'PENDING';
  record?: {
    recordType: 'CONSULTATION' | 'FOLLOW_UP' | 'EMERGENCY';
    diagnosis: string;
    prescription: string;
    notes: string;
    vitalSigns: Record<string, string | number>;
    attachments?: { name: string; file: string; size: number }[];
  };
};

const vitals = (
  bloodPressure: string,
  heartRate: number,
  temperature: number,
  weight: number,
  height: number,
) => ({ bloodPressure, heartRate, temperature, weight, height });

export const APPOINTMENTS: Appointment[] = [
  {
    patient: 0,
    doctor: 0,
    status: 'CONFIRMED',
    reason: 'Chequeo general',
    notes: 'Paciente refiere molestias leves en el pecho',
    payment: 'PENDING',
  },
  {
    patient: 1,
    doctor: 1,
    status: 'CONFIRMED',
    reason: 'Control pediátrico',
    notes: 'Vacunación pendiente',
    payment: 'COMPLETED',
  },
  {
    patient: 3,
    doctor: 3,
    status: 'CANCELLED',
    reason: 'Dolor en rodilla',
    notes: 'Paciente canceló por motivos personales',
  },
  {
    patient: 2,
    doctor: 2,
    status: 'ATTENDED',
    daysAgo: 5,
    reason: 'Consulta ginecológica',
    notes: 'Examen de rutina realizado',
    payment: 'COMPLETED',
    record: {
      recordType: 'CONSULTATION',
      diagnosis:
        'Examen ginecológico de rutina normal. No se detectaron anomalías.',
      prescription:
        'Continuar con controles anuales. Suplemento de ácido fólico 400mcg diario.',
      notes:
        'Paciente en buen estado general. Se recomienda mantener hábitos saludables.',
      vitalSigns: vitals('120/80', 72, 36.5, 65, 165),
    },
  },
  {
    patient: 1,
    doctor: 8,
    status: 'ATTENDED',
    daysAgo: 12,
    reason: 'Dolor de oído',
    notes: 'Control en 7 días',
    payment: 'COMPLETED',
    record: {
      recordType: 'CONSULTATION',
      diagnosis:
        'Otitis media aguda del oído derecho. Infección bacteriana leve.',
      prescription:
        'Amoxicilina 500mg cada 8 horas por 7 días. Ibuprofeno 400mg cada 8 horas si hay dolor.',
      notes:
        'Dolor intenso en oído derecho desde hace 3 días. Tímpano inflamado.',
      vitalSigns: vitals('115/75', 78, 37.8, 58, 160),
    },
  },
  {
    patient: 4,
    doctor: 0,
    status: 'ATTENDED',
    daysAgo: 11,
    reason: 'Control cardiológico',
    notes: 'Electrocardiograma realizado',
    payment: 'COMPLETED',
    record: {
      recordType: 'FOLLOW_UP',
      diagnosis:
        'Control cardiológico. Electrocardiograma dentro de parámetros normales.',
      prescription:
        'Continuar con Enalapril 10mg una vez al día. Dieta baja en sodio.',
      notes:
        'Antecedentes de hipertensión controlada. Próximo control en 6 meses.',
      vitalSigns: vitals('130/85', 68, 36.7, 82, 175),
      attachments: [
        {
          name: 'Electrocardiograma.pdf',
          file: 'ecg-report.pdf',
          size: 245680,
        },
      ],
    },
  },
  {
    patient: 7,
    doctor: 3,
    status: 'ATTENDED',
    daysAgo: 3,
    reason: 'Caída jugando fútbol',
    notes: 'Control en 10 días',
    payment: 'PENDING',
    record: {
      recordType: 'EMERGENCY',
      diagnosis: 'Esguince de tobillo derecho grado II.',
      prescription:
        'Reposo relativo 2 semanas. Hielo local. Vendaje compresivo. Diclofenaco 50mg cada 12 horas por 5 días.',
      notes: 'Radiografía descarta fractura. Muletas por 1 semana.',
      vitalSigns: vitals('125/80', 85, 36.8, 62, 158),
      attachments: [
        {
          name: 'Radiografía Tobillo Derecho.jpg',
          file: 'radiografia-tobillo.jpg',
          size: 1024000,
        },
        {
          name: 'Plan de Fisioterapia.pdf',
          file: 'plan-fisioterapia.pdf',
          size: 156789,
        },
      ],
    },
  },
  {
    patient: 1,
    doctor: 0,
    status: 'ATTENDED',
    daysAgo: 45,
    reason: 'Control de presión arterial',
    notes: 'Hipertensión controlada con medicación',
    payment: 'COMPLETED',
    record: {
      recordType: 'FOLLOW_UP',
      diagnosis: 'Hipertensión arterial grado 1 controlada',
      prescription: 'Enalapril 10mg c/24h. Control en 3 meses.',
      notes: 'Paciente adherente a tratamiento.',
      vitalSigns: vitals('130/85', 70, 36.6, 78, 170),
    },
  },
  {
    patient: 2,
    doctor: 1,
    status: 'ATTENDED',
    daysAgo: 60,
    reason: 'Vacunación infantil - refuerzo',
    notes: 'Vacuna triple viral aplicada',
    payment: 'COMPLETED',
  },
  {
    patient: 3,
    doctor: 2,
    status: 'ATTENDED',
    daysAgo: 75,
    reason: 'Control prenatal - segundo trimestre',
    notes: 'Ecografía morfológica normal',
    payment: 'COMPLETED',
    record: {
      recordType: 'FOLLOW_UP',
      diagnosis: 'Embarazo de 20 semanas, evolución normal',
      prescription:
        'Hierro 300mg/día. Ácido fólico 1mg/día. Control en 4 semanas.',
      notes: 'Feto único, FCF 145 lpm.',
      vitalSigns: vitals('110/70', 80, 36.7, 68, 162),
    },
  },
  {
    patient: 4,
    doctor: 3,
    status: 'CANCELLED',
    daysAgo: 90,
    reason: 'Dolor de rodilla',
    notes: 'Paciente canceló - viaje de trabajo',
  },
];

// paciente, plantilla, asunto, estado, intentos, hace cuántos días
export const EMAILS = [
  [0, 'BOOKING_CONFIRMATION', 'Confirmación de cita médica', 'SENT', 1, 0],
  [3, 'BOOKING_CANCELLATION', 'Cancelación de cita médica', 'SENT', 1, 2],
  [4, 'BOOKING_REMINDER', 'Recordatorio de cita médica', 'PENDING', 0, 0],
  [6, 'BOOKING_REMINDER', 'Ausencia en cita médica', 'FAILED', 3, 3],
  [2, 'BOOKING_REMINDER', 'Recordatorio de cita médica', 'RETRYING', 2, 0],
  [0, 'PASSWORD_RESET', 'Recuperación de contraseña', 'SENT', 1, 15],
  [1, 'WELCOME', 'Bienvenido a Clínica Perú', 'SENT', 1, 30],
] as const;
