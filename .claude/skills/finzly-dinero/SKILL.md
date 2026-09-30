---
name: finzly-dinero
description: Reglas para manejar montos de dinero en Finzly (backend y frontend) — tipos, cálculos, redondeo, formato COP y fechas. Úsala siempre que el código sume, reste, compare, valide, guarde o muestre montos, porcentajes, saldos o fechas de transacciones.
---

# Dinero en Finzly

## Almacenamiento
- En BD: `numeric(14,2)`. Montos SIEMPRE positivos; el signo lo da el tipo (`ingreso`, `gasto`, `transferencia`,
  `aporte`/`retiro`).
- El driver `pg` devuelve `numeric` como **string**. Mantenlo como string en entities y DTOs de salida.
  No lo conviertas con `parseFloat` para hacer cálculos.

## Cálculos en TypeScript
- Preferido: que los cálculos los haga PostgreSQL (vistas, SUM, ROUND).
- Si hay que calcular en TS, usar una librería decimal (`decimal.js` o `big.js`) o trabajar en centavos con
  `bigint`. Nunca `0.1 + 0.2` con `number`.
- Redondeo: 2 decimales, half-up, en un solo lugar (una función utilitaria compartida).
- Porcentajes (progreso, presupuesto usado): calcularlos en la vista o con decimal, redondear a 2 decimales.

## Validación de entrada
- Aceptar el monto como string numérico o número, validar: > 0, máximo 2 decimales, máximo 12 dígitos enteros.
- Rechazar `NaN`, `Infinity`, notación científica y separadores de miles en el payload (`"1.000.000"` no es válido
  en la API; el frontend limpia el formato antes de enviar).

## Formato para mostrar (frontend)
```ts
const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
cop.format(1500000); // "$ 1.500.000"
```
- Usar la moneda del usuario (`usu_moneda`), COP por defecto. Para COP mostrar sin decimales.
- Inputs de dinero: mostrar con separador de miles mientras se escribe, enviar el valor limpio.

## Fechas
- `tra_fecha` es `date` (día en que ocurrió); `*_creado_en` es `timestamptz` (cuándo se registró).
- Zona horaria del usuario: `usu_zona_horaria` (por defecto `America/Bogota`). "Hoy" y "este mes" se calculan
  en esa zona, no en UTC del servidor.
- Enviar/recibir fechas `date` como `YYYY-MM-DD` (string), nunca como `Date` de JS para evitar corrimientos de un día.
