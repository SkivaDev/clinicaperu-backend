# Datos de prueba (seeds)

Todos los datos son **ficticios**. Ambos scripts solo corren contra una base
local y se pueden repetir sin errores ni duplicados.

| Archivo | Qué hace |
|---------|----------|
| `seed.ts` | Base mínima: 1 admin, 8 pacientes, 11 doctores, 5 clínicas, horarios, slots de los próximos 30 días, citas, pagos y expedientes |
| `seed-data.ts` | Las listas de datos que usa `seed.ts` |
| `seed-reports-data.ts` | Historial de 6 meses para los reportes y 20 pacientes más |
| `seed-utils.ts` | Protección de base local y cálculo de horas |

## Uso

Con PostgreSQL corriendo y `DATABASE_URL` en `.env`:

```bash
npx prisma migrate deploy   # crea las tablas
npx prisma db seed          # datos base
pnpm seed:reports           # opcional: historial para reportes
```

Para empezar de cero (**borra toda la base local**):

```bash
npx prisma migrate reset
```

## Cuentas de prueba

Se inicia sesión con el DNI.

| Rol | DNI | Contraseña por defecto |
|-----|-----|------------------------|
| Admin | 12345678 | `admin123` |
| Paciente | 87654321 | `patient123` |
| Doctor | 44556677 | `doctor123` |

Para usar otras, define `SEED_ADMIN_PASSWORD`, `SEED_PATIENT_PASSWORD` y
`SEED_DOCTOR_PASSWORD`. Si la base ya estaba cargada, añade
`SEED_UPDATE_PASSWORDS=true` y ejecuta `npx prisma db seed` de nuevo.

Los pacientes extra de `seed:reports` no pueden iniciar sesión.

## Bases que no son locales

Los scripts se cancelan si el servidor de `DATABASE_URL` no es `localhost`,
`127.0.0.1`, `db` o `postgres`. Para una base remota de pruebas hay que definir
`ALLOW_REMOTE_SEED=true`. **No lo uses en producción**: crearía cuentas con
contraseñas conocidas.

## Qué significa "se puede repetir"

Si los datos ya existen, el script avisa y no toca nada. No actualiza ni
completa registros antiguos; para aplicar cambios de `seed-data.ts`, reinicia la
base local. Cada script carga todo en una transacción: si falla, no queda nada a
medias.
