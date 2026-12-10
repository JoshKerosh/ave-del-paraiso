import { HTTPException } from 'hono/http-exception';
import { describe, expect, it } from 'vitest';
import { crearApp } from './app';

const baseQueContesta = () => Promise.resolve();

describe('errores de la API', () => {
  it('una dirección que no existe responde 404 con el formato de error', async () => {
    const app = crearApp({ revisarBase: baseQueContesta });

    const respuesta = await app.request('/no-existe');

    expect(respuesta.status).toBe(404);
    expect(await respuesta.json()).toEqual({
      error: { codigo: 'no_existe', mensaje: 'Esa dirección no existe.' },
    });
  });

  it('un corte de Hono conserva su código y responde con el formato de error', async () => {
    const app = crearApp({ revisarBase: baseQueContesta });
    app.get('/prohibido', () => {
      throw new HTTPException(403);
    });

    const respuesta = await app.request('/prohibido');

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toEqual({
      error: { codigo: 'sin_permiso', mensaje: 'No hay permiso para hacer esto.' },
    });
  });

  it('un corte con un código sin mensaje propio responde con el mensaje general', async () => {
    const app = crearApp({ revisarBase: baseQueContesta });
    app.get('/raro', () => {
      throw new HTTPException(418);
    });

    const respuesta = await app.request('/raro');

    expect(respuesta.status).toBe(418);
    expect(await respuesta.json()).toEqual({
      error: { codigo: 'no_se_pudo', mensaje: 'No se pudo completar la petición.' },
    });
  });

  it('un error inesperado responde 500 con el formato de error, sin detalles internos', async () => {
    const app = crearApp({ revisarBase: baseQueContesta });
    app.get('/falla', () => {
      throw new Error('detalle interno que no debe salir');
    });

    const respuesta = await app.request('/falla');

    expect(respuesta.status).toBe(500);
    expect(await respuesta.json()).toEqual({
      error: { codigo: 'error_interno', mensaje: 'Algo falló en el servidor.' },
    });
  });
});
