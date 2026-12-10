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
    } catch (error) {
      // Base caída es un resultado esperado de esta ruta: se responde 503 en vez de dejarlo subir como 500,
      // pero la causa queda registrada para saber por qué.
      // eslint-disable-next-line no-console -- Hasta que llegue Sentry (F7-T4), la causa queda en los registros de Workers
      console.error('La base no contestó en /salud:', error);
      return c.json({ api: 'ok', base: 'caída' }, 503);
    }
  });
}
