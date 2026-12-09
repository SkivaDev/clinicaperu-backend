import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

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
    await this.$connect();
    // Configurar encoding UTF-8 para PostgreSQL
    await this.$executeRawUnsafe("SET client_encoding = 'UTF8'");
  }
}
