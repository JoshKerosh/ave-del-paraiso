import { exports } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';
import { crearApp } from '../app';

describe('GET /salud', () => {
  it('responde 200 con api y base en ok cuando la base contesta', async () => {
    // El Worker real, con Hyperdrive apuntando a ave_pruebas.
    const respuesta = await exports.default.fetch('http://api.prueba/salud');

    expect(respuesta.status).toBe(200);
    expect(await respuesta.json()).toEqual({ api: 'ok', base: 'ok' });
  });

  it('responde 503 con la base caída cuando la base no contesta', async () => {
    const app = crearApp({ revisarBase: () => Promise.reject(new Error('sin conexión')) });

    const respuesta = await app.request('/salud');

    expect(respuesta.status).toBe(503);
    expect(await respuesta.json()).toEqual({ api: 'ok', base: 'caída' });
  });
});
