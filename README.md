<div align="center">

# 🏥 Clínica Perú — API

Backend de un sistema de citas médicas: reservas por turnos, pagos simulados,
expedientes clínicos y reportes, con roles de administrador, doctor y paciente.

[**Probar la aplicación**](https://app.clinicaperu.org) ·
[**Documentación de la API (Swagger)**](https://api.clinicaperu.org/api/docs)

![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/BullMQ-Redis-DC382D?logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Render-2496ED?logo=docker&logoColor=white)

</div>

## Demo

Se inicia sesión con el **DNI**. Todos los datos son ficticios.

| Rol      | DNI        | Contraseña                  |
| -------- | ---------- | --------------------------- |
| Paciente | `87654321` | `Paciente2026` |
| Doctor   | `44556677` | `Doctor2026`   |

> El servidor usa un plan gratuito: la primera petición puede tardar unos 30
> segundos mientras despierta.

## Qué puedes probar

- **Como paciente:** buscar un doctor, reservar un turno, pagar (simulado),
  reprogramar o cancelar y revisar tu historial médico.
- **Como doctor:** ver la agenda, marcar citas como atendidas, registrar
  expedientes y bloquear días no disponibles.
- **Como administrador** (no público): clínicas, especialidades, horarios,
  cobros en efectivo y reportes.

## Puntos técnicos

- **Reserva transaccional:** el turno queda retenido 15 minutos mientras se paga
  y un proceso programado libera los pagos vencidos.
- **Autenticación:** token de acceso de 15 minutos y token de renovación, en
  cookies `HttpOnly` con `SameSite=Strict`.
- **Autorización por rol** y límite de peticiones, más estricto en inicio de
  sesión y registro.
- **Expedientes clínicos:** archivos en AWS S3 con enlaces temporales y registro
  de quién los consulta.
- **Correos en segundo plano** con colas de BullMQ y reintentos.
- **Tareas programadas** para generar turnos y actualizar citas.

## Arquitectura

```mermaid
flowchart LR
  web[Frontend Next.js] -->|HTTPS + cookies| api[API NestJS]
  api --> db[(PostgreSQL · Neon)]
  api --> redis[(Redis · colas BullMQ)]
  api --> s3[AWS S3]
  redis --> mail[Resend]
```

El código está organizado por dominio en `src/` (`auth`, `appointments`,
`slots`, `payments`, `medical-records`, `reports`, …). El modelo de datos está
en [`prisma/schema.prisma`](./prisma/schema.prisma).

## Ejecutarlo en local

Necesitas Node.js 20, pnpm 10 y Docker.

```bash
git clone https://github.com/SkivaDev/clinicaperu-backend.git
cd clinicaperu-backend
pnpm install
cp .env.example .env        # completa las variables
docker compose up -d db redis
npx prisma migrate deploy
npx prisma db seed          # datos de prueba
pnpm start:dev
```

PostgreSQL queda en el puerto **5435**: ajusta `DATABASE_URL` en tu `.env`.
La API responde en `http://localhost:3000` y Swagger en `/api/docs`.

Las cuentas y contraseñas locales se explican en la
[guía de datos de prueba](./prisma/SEED_REPORTS_README.md).

## Despliegue

Cada cambio en `main` despliega en Render con el [`Dockerfile`](./Dockerfile)
(zona horaria `America/Lima`). Las migraciones **no** se aplican solas: se
ejecuta `prisma migrate deploy` contra la base.

## Sobre este proyecto

Proyecto personal desarrollado de principio a fin, con datos ficticios. Integré
herramientas de IA en mi flujo de trabajo para escribir código, aprender
tecnologías nuevas y resolver bloqueos técnicos más rápido.

## Autor

**Fabrizio Ortiz Orellana** —
[LinkedIn](https://www.linkedin.com/in/fabri-ort-orellana/) ·
fabrizioortizo.main@gmail.com

Licencia [MIT](./LICENSE).
