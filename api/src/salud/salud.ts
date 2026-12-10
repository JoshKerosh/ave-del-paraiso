import { Hono } from 'hono';

/** Termina sin error si la base contesta; falla si no. */
export type RevisarBase = () => Promise<void>;

/**
 * `GET /salud`: dice si la API y la base responden. La usa el monitor externo (F7-T4).
 * Responde su propio formato y no `{ error }`: es un estado, no un error, y el monitor solo mira el código HTTP.
 */
export function rutasDeSalud(revisarBase: RevisarBase) {
  return new Hono().get('/', async (c) => {
    try {
      await revisarBase();
      return c.json({ api: 'ok', base: 'ok' });
    } catch {
      // Base caída es un resultado esperado de esta ruta: se responde 503 en vez de dejarlo subir como 500.
      return c.json({ api: 'ok', base: 'caída' }, 503);
    }
  });
}
