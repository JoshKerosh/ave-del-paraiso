import postgres from 'postgres';
import type { RevisarBase } from './salud/salud';

/** Segundos que se espera a que la base acepte la conexión antes de darla por caída. */
const SEGUNDOS_PARA_CONECTAR = 5;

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
      await sql`SELECT 1`;
    } finally {
      await sql.end();
    }
  };
}
