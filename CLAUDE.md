# Finzly

App de finanzas personales: cuentas, ingresos/gastos, transferencias, presupuestos,
metas de ahorro, deudas, pagos programados y estadísticas. Usuario objetivo: Colombia (COP).

## Stack
- Backend: Node.js + TypeScript, Express, TypeORM, PostgreSQL (esquema `finzly`)
- Frontend: pendiente
- Idioma del dominio: español (tablas, columnas y entidades en español)

> Si algo de esta sección no coincide con el código real, corrígelo aquí.

## Comandos
- `npm run dev` — levantar el backend con nodemon (desde `backend/`)
- `npm run build` — compilar TypeScript
- `npm test` — tests (pendiente de configurar)
- `npm run migration:baseline` — registrar migraciones en BD existente sin ejecutarlas (usar una vez en setup inicial)
- `npm run migration:run` — aplicar migraciones pendientes (requiere `DB_MIGRATION_USER`)
- `npm run migration:revert` — revertir la última migración

## Arquitectura hexagonal (reglas obligatorias)

```
backend/src/
├── domain/            Entidades de dominio + Ports (interfaces). TypeScript puro.
├── application/       Casos de uso. Dependen SOLO de domain.
└── infraestructure/   Adapters (TypeORM), entities ORM, controllers, routes, DTOs, config.
```

- `domain/` NO importa nada de `application/`, `infraestructure/`, TypeORM, Express ni librerías externas.
- `application/` recibe los Ports por constructor (inyección de dependencias), nunca instancia adapters.
- Controllers solo: validar DTO → llamar al caso de uso → mapear respuesta. Cero lógica de negocio.
- Las entidades TypeORM (`infraestructure/entities`) NO son las entidades de dominio. El adapter mapea entre ambas.
- Para crear o modificar un módulo usa la skill `finzly-hexagonal`.

## Wiring de dependencias
No hay contenedor DI. Cada `<Modulo>Routes.ts` instancia directamente:
```ts
const adapter = new <Modulo>Adapter();
const app    = new <Modulo>Application(adapter);
const ctrl   = new <Modulo>Controller(app);
```
La cadena Adapter → Application → Controller se construye en el archivo de rutas.

## Base de datos
- Fuente de verdad del esquema: `docs/db/finzly_schema_v2.sql`. Léelo antes de tocar entidades o queries.
- TypeORM con `synchronize: false` SIEMPRE. Los cambios de esquema van en migraciones.
- Los saldos NO se guardan: se leen de las vistas (`vista_saldo_cuentas`, `vista_resumen_mensual`,
  `vista_categorias_mes`, `vista_presupuestos`, `vista_progreso_metas`, `vista_estado_deudas`,
  `vista_resumen_usuario`). Nunca agregues columnas de saldo ni triggers de negocio.
- Al registrar un usuario, el caso de uso llama `SELECT finzly.crear_datos_iniciales($1)` en la misma transacción.
- Operaciones que tocan varias tablas (ej. pago de deuda = transacción + pago_deuda) van en una transacción de BD.

## Usuarios de BD y migraciones
- **App runtime** (`con_data_base.ts`): usa `DB_USER`/`DB_PASSWORD` → usuario `finzly_app` (solo DML).
- **CLI de migraciones** (`data-source.ts`): usa `DB_MIGRATION_USER`/`DB_MIGRATION_PASSWORD` → usuario con DDL.
  Si no se definen, cae al `DB_USER`/`DB_PASSWORD` como fallback.
- **BD existente (setup)**: correr `npm run migration:baseline` UNA VEZ para registrar el schema inicial
  y `AddVistaIngresosMes` como ya aplicados, sin tocar la BD. Luego `migration:run` solo aplica migraciones nuevas.
- **BD nueva (docker-compose)**: correr directamente `migration:run`; ejecuta `InitialSchema` + migraciones siguientes.

## Seguridad (no negociable)
- El `usuario_id` SIEMPRE sale del token JWT (authMiddleware), nunca del body, query ni params.
- `authMiddleware` (`infraestructure/web/authMiddleware.ts`) verifica el JWT y pone el payload en
  `(request as any).user`. El payload del token tiene la forma `{ usuario_id: number, email: string }`.
  Los controllers leen el ID como `(request as any).user.usuario_id`.
- Toda query de lectura, edición o borrado filtra por `usuario_id`. Si el recurso no es del usuario → 404 (no 403).
- Nunca devolver `usu_password_hash` en ninguna respuesta.
- Validar todos los DTOs en el borde (controller) antes de llegar al caso de uso.

## Dinero
- Reglas completas en la skill `finzly-dinero`. Resumen: nunca `number` con decimales para
  cálculos de dinero, `numeric` llega como string desde pg, montos siempre positivos (el tipo da el signo).

## Convenciones
- Archivos por módulo: `<Modulo>.ts`, `<Modulo>Port.ts`, `<Modulo>Application.ts`, `<Modulo>Adapter.ts`,
  `<Modulo>Entity.ts`, `<Modulo>Controller.ts`, `<Modulo>Routes.ts`, `dtos/<Modulos>/<modulo>.dto.ts`.
- Respuestas de error con formato consistente: `{ error: { code, message } }`.
- Commits pequeños por módulo.
