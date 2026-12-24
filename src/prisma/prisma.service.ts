import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';

const CONNECT_ATTEMPTS = 5;
const RETRY_STEP_MS = 2000;
// Servidor inalcanzable o que tarda demasiado en responder
const TRANSIENT_ERRORS = ['P1001', 'P1002'];

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    super({
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
      // El hash nunca sale en una consulta salvo que se pida explícitamente
      // con `omit: { passwordHash: false }` (login y cambio de contraseña).
      omit: { user: { passwordHash: true } },
    });
  }

  async onModuleInit() {
    await this.connectWithRetry();
    // Configurar encoding UTF-8 para PostgreSQL
    await this.$executeRawUnsafe("SET client_encoding = 'UTF8'");
  }

  /** La base gestionada puede tardar en despertar: no rendirse al primer fallo. */
  private async connectWithRetry() {
    for (let attempt = 1; ; attempt++) {
      try {
        await this.$connect();
        return;
      } catch (error) {
        const transient =
          error instanceof Prisma.PrismaClientInitializationError &&
          TRANSIENT_ERRORS.includes(error.errorCode ?? '');
        if (!transient || attempt === CONNECT_ATTEMPTS) throw error;

        const wait = attempt * RETRY_STEP_MS;
        new Logger(PrismaService.name).warn(
          `Base de datos no disponible (intento ${attempt}/${CONNECT_ATTEMPTS}); reintento en ${wait / 1000} s`,
        );
        await new Promise((resolve) => setTimeout(resolve, wait));
      }
    }
  }
}
