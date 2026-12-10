import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { respuestaDeError, respuestaPorEstado } from './errores';
import { rutasDeSalud, type RevisarBase } from './salud/salud';

/** Lo que la app necesita de afuera. En producción lo entrega index.ts; en las pruebas, cada prueba. */
export interface Dependencias {
  revisarBase: RevisarBase;
}

/** Único lugar que arma la API: registra los módulos y el manejo de errores (docs/standards.md §2). */
export function crearApp({ revisarBase }: Dependencias): Hono {
  const app = new Hono();

  app.route('/salud', rutasDeSalud(revisarBase));

  app.notFound((c) => c.json(respuestaPorEstado(404), 404));

  app.onError((error, c) => {
    // Un corte esperado (sin sesión, sin permiso, CSRF…) conserva su código; no es un error del servidor.
    if (error instanceof HTTPException) {
      return c.json(respuestaPorEstado(error.status), error.status);
    }
    // eslint-disable-next-line no-console -- Hasta que llegue Sentry (F7-T4), el error queda en los registros de Workers
    console.error(error);
    return c.json(respuestaDeError('error_interno', 'Algo falló en el servidor.'), 500);
  });

  return app;
}
