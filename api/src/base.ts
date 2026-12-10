import postgres from 'postgres';
import type { RevisarBase } from './salud/salud';

/** Segundos que se espera a que la base acepte la conexión. */
const SEGUNDOS_PARA_CONECTAR = 5;
/** Milisegundos que se espera la respuesta de `SELECT 1` una vez conectada. */
const MILISEGUNDOS_PARA_CONTESTAR = 3000;
/** Segundos que se espera a cerrar la conexión antes de cortarla. */
const SEGUNDOS_PARA_CERRAR = 1;

/** Falla si `promesa` no termina en `milisegundos`. Así una base que no contesta no cuelga la petición. */
export async function conTiempoMaximo<T>(promesa: Promise<T>, milisegundos: number): Promise<T> {
  let temporizador: ReturnType<typeof setTimeout> | null = null;
  const vencida = new Promise<never>((_, rechazar) => {
    temporizador = setTimeout(() => {
      rechazar(new Error(`No terminó en ${String(milisegundos)} ms`));
    }, milisegundos);
  });
  try {
    return await Promise.race([promesa, vencida]);
  } finally {
    clearTimeout(temporizador);
  }
}

/**
 * Revisa la base con `SELECT 1` a través de Hyperdrive.
 * Una conexión por llamada: Hyperdrive ya mantiene abiertas las conexiones reales a PostgreSQL.
 */
export function crearRevisarBase(hyperdrive: Hyperdrive): RevisarBase {
  return async () => {
    const sql = postgres(hyperdrive.connectionString, {
      max: 1,
      // Sin esto, postgres.js consulta los tipos de la base en cada conexión nueva.
      fetch_types: false,
      connect_timeout: SEGUNDOS_PARA_CONECTAR,
    });
    try {
      // connect_timeout solo limita la conexión: si la base acepta pero no contesta, esto corta.
      await conTiempoMaximo(sql`SELECT 1`.execute(), MILISEGUNDOS_PARA_CONTESTAR);
    } finally {
      await sql.end({ timeout: SEGUNDOS_PARA_CERRAR });
    }
  };
}
